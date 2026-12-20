const API_URL = window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost"
    ? "http://127.0.0.1:8000"
    : "https://to-do-mels.onrender.com";

// Функция-помощник: достает токен из localStorage
function getToken() {
    return localStorage.getItem("token");
}

// --- Функции для работы с задачами (теперь с токеном) ---

export async function fetchTasks() {
    const res = await fetch(`${API_URL}/tasks/`, {
        headers: { "Authorization": `Bearer ${getToken()}` }
    });
    if (res.status === 401) throw new Error("Unauthorized");
    if (!res.ok) throw new Error("Ошибка загрузки задач");
    return await res.json();
}

export async function createTask(title, description) {
    const res = await fetch(`${API_URL}/tasks/`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${getToken()}`
        },
        body: JSON.stringify({ title, description: description || null }),
    });
    if (!res.ok) throw new Error("Ошибка создания задачи");
    return await res.json();
}

export async function completeTask(id) {
    const res = await fetch(`${API_URL}/tasks/${id}/complete`, {
        method: "PATCH",
        headers: { "Authorization": `Bearer ${getToken()}` }
    });
    if (!res.ok) throw new Error("Ошибка обновления статуса");
    return await res.json();
}

export async function deleteTask(id) {
    const res = await fetch(`${API_URL}/tasks/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${getToken()}` }
    });
    if (!res.ok) throw new Error("Ошибка удаления");
}

export async function updateTask(id, title, description) {
    const res = await fetch(`${API_URL}/tasks/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${getToken()}`
        },
        body: JSON.stringify({ title, description: description || null }),
    });
    if (!res.ok) throw new Error("Ошибка редактирования");
    return await res.json();
}

// --- Новые функции для авторизации ---

export async function login(email, password) {
    // FastAPI ждет данные в формате form-data (x-www-form-urlencoded), а не JSON
    const formData = new URLSearchParams();
    formData.append("username", email);
    formData.append("password", password);

    const res = await fetch(`${API_URL}/token`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formData
    });

    if (!res.ok) throw new Error("Неверный email или пароль");
    const data = await res.json();

    // Сохраняем токен в браузере
    localStorage.setItem("token", data.access_token);
}

export async function register(email, password) {
    const res = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
    });
    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Ошибка регистрации");
    }
}