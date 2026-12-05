def test_create_task(client):
    response = client.post(
        "/tasks/",
        json={"title": "Тестовая задача", "description": "Описание"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["title"] == "Тестовая задача"
    assert data["description"] == "Описание"
    assert data["completed"] is False
    assert "id" in data

def test_read_tasks(client):
    # Сначала создадим задачу
    client.post("/tasks/", json={"title": "Задача 1"})
    
    response = client.get("/tasks/")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 1
    assert data[0]["title"] == "Задача 1"

def test_complete_task(client):
    # Создаём задачу
    response = client.post("/tasks/", json={"title": "Задача для выполнения"})
    task_id = response.json()["id"]
    
    # Отмечаем выполненной
    response = client.patch(f"/tasks/{task_id}/complete")
    assert response.status_code == 200
    assert response.json()["completed"] is True

def test_update_task(client):
    # Создаём задачу
    response = client.post("/tasks/", json={"title": "Старое название"})
    task_id = response.json()["id"]
    
    # Обновляем
    response = client.put(
        f"/tasks/{task_id}",
        json={"title": "Новое название"}
    )
    assert response.status_code == 200
    assert response.json()["title"] == "Новое название"

def test_delete_task(client):
    # Создаём задачу
    response = client.post("/tasks/", json={"title": "Удаляемая задача"})
    task_id = response.json()["id"]
    
    # Удаляем
    response = client.delete(f"/tasks/{task_id}")
    assert response.status_code == 200
    
    # Проверяем, что её больше нет
    response = client.get("/tasks/")
    assert len(response.json()) == 0

def test_task_not_found(client):
    response = client.patch("/tasks/99999/complete")
    assert response.status_code == 404