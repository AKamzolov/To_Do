const API_URL = window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost"
    ? "http://127.0.0.1:8000"
    : "https://to-do-mels.onrender.com";

export async function fetchTasks() {
    const res = await fetch(`${API_URL}/tasks/`);
    if (!res.ok) throw new Error("Ошибка загрузки задач");
    return await res.json();
}

export async function createTask(title, description) {
    const res = await fetch(`${API_URL}/tasks/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description: description || null }),
    });
    if (!res.ok) throw new Error("Ошибка создания задачи");
    return await res.json();
}

export async function completeTask(id) {
    const res = await fetch(`${API_URL}/tasks/${id}/complete`, { method: "PATCH" });
    if (!res.ok) throw new Error("Ошибка обновления статуса");
    return await res.json();
}

export async function deleteTask(id) {
    const res = await fetch(`${API_URL}/tasks/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Ошибка удаления");
}

export async function updateTask(id, title) {
    const res = await fetch(`${API_URL}/tasks/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
    });
    if (!res.ok) throw new Error("Ошибка редактирования");
    return await res.json();
}