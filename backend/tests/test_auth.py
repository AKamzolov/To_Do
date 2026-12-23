def test_register_user(client):
    response = client.post(
        "/register",
        json={"email": "new@test.com", "password": "secret"}
    )
    assert response.status_code == 200
    assert response.json()["email"] == "new@test.com"

def test_register_duplicate_email(client):
    client.post("/register", json={"email": "dup@test.com", "password": "secret"})
    response = client.post(
        "/register",
        json={"email": "dup@test.com", "password": "other"}
    )
    assert response.status_code == 400

def test_login_success(client):
    client.post("/register", json={"email": "login@test.com", "password": "secret"})
    response = client.post(
        "/token",
        data={"username": "login@test.com", "password": "secret"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"

def test_login_wrong_password(client):
    client.post("/register", json={"email": "wrong@test.com", "password": "secret"})
    response = client.post(
        "/token",
        data={"username": "wrong@test.com", "password": "wrong"}
    )
    assert response.status_code == 401

def test_tasks_require_auth(client):
    response = client.get("/tasks/")
    assert response.status_code == 401

def test_user_isolation(client):
    # Пользователь A
    client.post("/register", json={"email": "a@test.com", "password": "secret"})
    token_a = client.post(
        "/token",
        data={"username": "a@test.com", "password": "secret"}
    ).json()["access_token"]
    client.headers.update({"Authorization": f"Bearer {token_a}"})
    client.post("/tasks/", json={"title": "Задача A"})

    # Пользователь B
    client.post("/register", json={"email": "b@test.com", "password": "secret"})
    token_b = client.post(
        "/token",
        data={"username": "b@test.com", "password": "secret"}
    ).json()["access_token"]

    # Переключаем токен на B
    client.headers.update({"Authorization": f"Bearer {token_b}"})
    response = client.get("/tasks/")
    assert response.status_code == 200
    assert len(response.json()) == 0  # B не видит задачи A