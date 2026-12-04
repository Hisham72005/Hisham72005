def register_and_login(client):
    response = client.post(
        "/auth/register",
        json={
            "username": "inventory_admin",
            "email": "admin@example.com",
            "password": "strong-test-password",
        },
    )
    assert response.status_code == 201
    login = client.post(
        "/auth/login",
        json={"email": "admin@example.com", "password": "strong-test-password"},
    )
    assert login.status_code == 200
    return {"Authorization": f"Bearer {login.json()['access_token']}"}


def test_health_and_protected_routes(client):
    assert client.get("/health").json() == {"status": "ok"}
    assert client.get("/products").status_code == 401


def test_inventory_lifecycle_and_audit_history(client):
    headers = register_and_login(client)
    me = client.get("/auth/me", headers=headers)
    assert me.status_code == 200
    assert me.json()["username"] == "inventory_admin"

    category = client.post(
        "/categories",
        headers=headers,
        json={"name": "Components", "description": "Electronic components"},
    )
    assert category.status_code == 201
    category_id = category.json()["id"]

    product = client.post(
        "/products",
        headers=headers,
        json={
            "sku": "RES-100",
            "name": "Resistor 100 Ohm",
            "category_id": category_id,
            "unit_price": "0.15",
            "initial_quantity": 10,
        },
    )
    assert product.status_code == 201
    product_id = product.json()["id"]
    assert product.json()["quantity"] == 10

    incoming = client.post(
        f"/products/{product_id}/movements",
        headers=headers,
        json={"movement_type": "in", "quantity": 5, "note": "Restock"},
    )
    assert incoming.status_code == 201
    assert incoming.json()["previous_quantity"] == 10
    assert incoming.json()["new_quantity"] == 15

    outgoing = client.post(
        f"/products/{product_id}/movements",
        headers=headers,
        json={"movement_type": "out", "quantity": 4, "note": "Order dispatch"},
    )
    assert outgoing.status_code == 201
    assert outgoing.json()["new_quantity"] == 11

    insufficient = client.post(
        f"/products/{product_id}/movements",
        headers=headers,
        json={"movement_type": "out", "quantity": 99},
    )
    assert insufficient.status_code == 409

    listing = client.get("/products?search=Resistor&page=1&page_size=10", headers=headers)
    assert listing.status_code == 200
    assert listing.json()["total"] == 1
    assert listing.json()["items"][0]["quantity"] == 11

    history = client.get(f"/products/{product_id}/movements", headers=headers)
    assert history.status_code == 200
    assert history.json()["total"] == 3
    assert [item["movement_type"] for item in history.json()["items"]] == ["out", "in", "in"]


def test_duplicate_identity_and_sku_are_rejected(client):
    headers = register_and_login(client)
    duplicate_user = client.post(
        "/auth/register",
        json={
            "username": "inventory_admin",
            "email": "other@example.com",
            "password": "strong-test-password",
        },
    )
    assert duplicate_user.status_code == 409

    first = client.post(
        "/products",
        headers=headers,
        json={"sku": "SKU-1", "name": "Cable", "unit_price": "2.50"},
    )
    second = client.post(
        "/products",
        headers=headers,
        json={"sku": "SKU-1", "name": "Another cable", "unit_price": "3.00"},
    )
    assert first.status_code == 201
    assert second.status_code == 409


def test_pagination_and_validation(client):
    headers = register_and_login(client)
    for number in range(3):
        response = client.post(
            "/products",
            headers=headers,
            json={"sku": f"ITEM-{number}", "name": f"Item {number}", "unit_price": "1.00"},
        )
        assert response.status_code == 201
    page = client.get("/products?page=2&page_size=2", headers=headers)
    assert page.status_code == 200
    assert page.json()["total"] == 3
    assert len(page.json()["items"]) == 1
    bad = client.post(
        "/products",
        headers=headers,
        json={"sku": "BAD", "name": "Bad", "unit_price": "-1"},
    )
    assert bad.status_code == 422
