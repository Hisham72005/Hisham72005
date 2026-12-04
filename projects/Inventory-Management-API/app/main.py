from fastapi import FastAPI

from app.routers import auth, categories, products

app = FastAPI(
    title="Inventory Management API",
    description="Authenticated inventory, product catalogue, stock movement, and audit APIs.",
    version="1.0.0",
)

app.include_router(auth.router)
app.include_router(categories.router)
app.include_router(products.router)


@app.get("/", tags=["system"])
def root():
    return {"name": "Inventory Management API", "docs": "/docs"}


@app.get("/health", tags=["system"])
def health():
    return {"status": "ok"}
