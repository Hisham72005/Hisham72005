from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models import Category, Product, StockMovement, User
from app.schemas import (
    MovementPage,
    ProductCreate,
    ProductPage,
    ProductRead,
    ProductUpdate,
    StockMovementCreate,
    StockMovementRead,
)

router = APIRouter(prefix="/products", tags=["products"], dependencies=[Depends(get_current_user)])


@router.post("", response_model=ProductRead, status_code=status.HTTP_201_CREATED)
def create_product(
    payload: ProductCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if payload.category_id is not None and db.get(Category, payload.category_id) is None:
        raise HTTPException(status_code=404, detail="Category not found")
    product = Product(
        sku=payload.sku.strip(),
        name=payload.name.strip(),
        description=payload.description,
        category_id=payload.category_id,
        unit_price=payload.unit_price,
        quantity=payload.initial_quantity,
    )
    db.add(product)
    try:
        db.flush()
        if payload.initial_quantity:
            db.add(
                StockMovement(
                    product_id=product.id,
                    user_id=current_user.id,
                    movement_type="in",
                    quantity=payload.initial_quantity,
                    previous_quantity=0,
                    new_quantity=payload.initial_quantity,
                    note="Initial stock",
                )
            )
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="SKU already exists") from None
    db.refresh(product)
    return product


@router.get("", response_model=ProductPage)
def list_products(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    search: str | None = Query(default=None, max_length=160),
    category_id: int | None = Query(default=None, ge=1),
    db: Session = Depends(get_db),
):
    query = select(Product).where(Product.is_active.is_(True))
    if search:
        term = f"%{search.strip()}%"
        query = query.where(or_(Product.name.ilike(term), Product.sku.ilike(term)))
    if category_id is not None:
        query = query.where(Product.category_id == category_id)
    total = db.scalar(select(func.count()).select_from(query.subquery())) or 0
    items = db.scalars(
        query.order_by(Product.id).offset((page - 1) * page_size).limit(page_size)
    ).all()
    return ProductPage(items=items, total=total, page=page, page_size=page_size)


@router.get("/{product_id}", response_model=ProductRead)
def get_product(product_id: int, db: Session = Depends(get_db)):
    product = db.get(Product, product_id)
    if product is None or not product.is_active:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


@router.patch("/{product_id}", response_model=ProductRead)
def update_product(product_id: int, payload: ProductUpdate, db: Session = Depends(get_db)):
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    changes = payload.model_dump(exclude_unset=True)
    if "category_id" in changes and changes["category_id"] is not None:
        if db.get(Category, changes["category_id"]) is None:
            raise HTTPException(status_code=404, detail="Category not found")
    for key, value in changes.items():
        setattr(product, key, value)
    db.commit()
    db.refresh(product)
    return product


@router.post("/{product_id}/movements", response_model=StockMovementRead, status_code=status.HTTP_201_CREATED)
def create_stock_movement(
    product_id: int,
    payload: StockMovementCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    product = db.scalar(select(Product).where(Product.id == product_id).with_for_update())
    if product is None or not product.is_active:
        raise HTTPException(status_code=404, detail="Product not found")
    previous = product.quantity
    if payload.movement_type == "out" and payload.quantity > previous:
        raise HTTPException(status_code=409, detail="Insufficient stock")
    new_quantity = previous + payload.quantity if payload.movement_type == "in" else previous - payload.quantity
    product.quantity = new_quantity
    movement = StockMovement(
        product_id=product.id,
        user_id=current_user.id,
        movement_type=payload.movement_type,
        quantity=payload.quantity,
        previous_quantity=previous,
        new_quantity=new_quantity,
        note=payload.note,
    )
    db.add(movement)
    db.commit()
    db.refresh(movement)
    return movement


@router.get("/{product_id}/movements", response_model=MovementPage)
def list_product_movements(
    product_id: int,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    if db.get(Product, product_id) is None:
        raise HTTPException(status_code=404, detail="Product not found")
    query = select(StockMovement).where(StockMovement.product_id == product_id)
    total = db.scalar(select(func.count()).select_from(query.subquery())) or 0
    items = db.scalars(
        query.order_by(StockMovement.id.desc()).offset((page - 1) * page_size).limit(page_size)
    ).all()
    return MovementPage(items=items, total=total, page=page, page_size=page_size)
