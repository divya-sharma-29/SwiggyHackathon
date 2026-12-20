from app import app
from fastapi.testclient import TestClient

client = TestClient(app)


def test_health():
    assert client.get("/health").json() == {"status": "ok"}


def test_recommendations_fallback_for_new_student():
    response = client.post(
        "/recommendations",
        json={
            "student_id": "new-student",
            "budget": 150,
            "cuisines": ["Maharashtrian"],
            "meal_type": "Lunch",
            "items": [
                {"dish": "Poha", "cuisine": "Maharashtrian", "provider": "A", "price": 90,
                 "meal_type": "Breakfast", "diet": "vegetarian"},
                {"dish": "Varan Bhaat", "cuisine": "Maharashtrian", "provider": "A", "price": 120,
                 "meal_type": "Lunch", "diet": "vegetarian"},
            ],
        },
    )
    assert response.status_code == 200
    assert response.json()["recommendations"]


def test_student_registration_login_and_role_authorization():
    email = "student-auth-test@example.com"
    registration = client.post(
        "/auth/register",
        json={
            "name": "Auth Test Student",
            "email": email,
            "password": "strong-password",
            "phone": "9876543210",
            "role": "student",
        },
    )
    assert registration.status_code in (201, 409)
    login = client.post(
        "/auth/login",
        json={"email": email, "password": "strong-password"},
    )
    assert login.status_code == 200
    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    assert client.get("/auth/me", headers=headers).status_code == 200
    assert client.get("/student/me", headers=headers).status_code == 200
    assert client.get("/provider/me", headers=headers).status_code == 403


def test_persistent_cart_uses_backend_prices_and_prevents_multiple_providers():
    provider_registration = client.post(
        "/auth/register",
        json={
            "name": "Cart Provider",
            "email": "cart-provider@example.com",
            "password": "strong-password",
            "role": "provider",
        },
    )
    provider_token = (
        provider_registration.json().get("access_token")
        if provider_registration.status_code in (201, 409)
        else None
    )
    if not provider_token:
        provider_login = client.post(
            "/auth/login",
            json={"email": "cart-provider@example.com", "password": "strong-password"},
        )
        provider_token = provider_login.json()["access_token"]

    provider_headers = {"Authorization": f"Bearer {provider_token}"}
    assert client.put(
        "/menu-items/test-menu-a",
        headers=provider_headers,
        json={
            "id": "test-menu-a",
            "provider_id": "provider-a",
            "name": "Test Meal",
            "cuisine": "Maharashtrian",
            "meal_type": "Lunch",
            "price_paise": 12500,
            "available": True,
        },
    ).status_code == 200
    assert client.put(
        "/menu-items/test-menu-b",
        headers=provider_headers,
        json={
            "id": "test-menu-b",
            "provider_id": "provider-b",
            "name": "Other Meal",
            "price_paise": 9000,
            "available": True,
        },
    ).status_code == 200

    student_registration = client.post(
        "/auth/register",
        json={
            "name": "Cart Student",
            "email": "cart-student@example.com",
            "password": "strong-password",
            "role": "student",
        },
    )
    if student_registration.status_code == 409:
        student_login = client.post(
            "/auth/login",
            json={"email": "cart-student@example.com", "password": "strong-password"},
        )
        student_token = student_login.json()["access_token"]
    else:
        student_token = student_registration.json()["access_token"]
    student_headers = {"Authorization": f"Bearer {student_token}"}

    cart = client.put(
        "/cart",
        headers=student_headers,
        json={"items": [{"menu_item_id": "test-menu-a", "quantity": 2}]},
    )
    assert cart.status_code == 200
    assert cart.json()["subtotal_paise"] == 25000

    mixed = client.put(
        "/cart",
        headers=student_headers,
        json={
            "items": [
                {"menu_item_id": "test-menu-a", "quantity": 1},
                {"menu_item_id": "test-menu-b", "quantity": 1},
            ]
        },
    )
    assert mixed.status_code == 409
