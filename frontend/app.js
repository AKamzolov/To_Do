import * as api from "./api.js";
import * as ui from "./ui.js";

// Элементы экранов
const authScreen = document.getElementById("auth-screen");
const registerScreen = document.getElementById("register-screen");
const mainApp = document.getElementById("main-app");

// Формы
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const taskForm = document.getElementById("task-form");
const logoutBtn = document.getElementById("logout-btn");

let currentFilter = "all";
let allTasks = [];

// --- Управление экранами ---
function showScreen(screen) {
    authScreen.classList.add("hidden");
    registerScreen.classList.add("hidden");
    mainApp.classList.add("hidden");
    screen.classList.remove("hidden");
}

// Проверяем, есть ли токен при загрузке страницы
function checkAuth() {
    const token = localStorage.getItem("token");
    if (token) {
        showScreen(mainApp);
        loadAndRender();
    } else {
        showScreen(authScreen);
    }
}

// --- Загрузка данных ---
async function loadAndRender() {
    try {
        allTasks = await api.fetchTasks();
        ui.renderCounter(allTasks);

        const visible = allTasks.filter(t => {
            if (currentFilter === "active") return !t.completed;
            if (currentFilter === "done") return t.completed;
            return true;
        });
        ui.renderTasks(visible);
    } catch (error) {
        if (error.message === "Unauthorized") {
            // Токен протух или неверный — выкидываем на экран входа
            localStorage.removeItem("token");
            showScreen(authScreen);
            ui.showToast("Сессия истекла, войдите снова", "error");
        } else {
            ui.showToast("Не удалось загрузить задачи", "error");
        }
    }
}

// --- Обработчики авторизации ---
loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;
    try {
        await api.login(email, password);
        showScreen(mainApp);
        loginForm.reset();
        loadAndRender();
        ui.showToast("Вы вошли в систему", "success");
    } catch (error) {
        ui.showToast(error.message, "error");
    }
});

registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("register-email").value;
    const password = document.getElementById("register-password").value;
    try {
        await api.register(email, password);
        ui.showToast("Аккаунт создан, войдите", "success");
        showScreen(authScreen);
        registerForm.reset();
    } catch (error) {
        ui.showToast(error.message, "error");
    }
});

logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("token");
    showScreen(authScreen);
    ui.showToast("Вы вышли из системы");
});

// Переключение экранов
document.getElementById("show-register").addEventListener("click", (e) => {
    e.preventDefault();
    showScreen(registerScreen);
});
document.getElementById("show-login").addEventListener("click", (e) => {
    e.preventDefault();
    showScreen(authScreen);
});

// --- Работа с задачами ---
taskForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const title = document.getElementById("title").value.trim();
    const description = document.getElementById("description").value.trim();
    if (!title) return;
    try {
        await api.createTask(title, description);
        taskForm.reset();
        await loadAndRender();
    } catch (error) {
        ui.showToast(error.message, "error");
    }
});

ui.list.addEventListener("click", async (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const id = btn.dataset.id;
    const action = btn.dataset.action;
    try {
        if (action === "complete") await api.completeTask(id);
        else if (action === "delete") await api.deleteTask(id);
        else if (action === "edit") {
            const li = btn.closest("li");
            const task = allTasks.find(t => t.id === parseInt(id));
            if (!task) return;
            ui.renderEditForm(li, task);
            return; // выходим, чтобы не вызывать loadAndRender()
        } else if (action === "save") {
            const li = btn.closest("li");
            const title = li.querySelector(".edit-input").value.trim();
            const description = li.querySelector(".edit-desc").value.trim();
            if (!title) return;
            await api.updateTask(id, title, description);
        } else if (action === "cancel") {
            return loadAndRender(); // просто перерисовываем карточку без сохранения
        }
        await loadAndRender();
    } catch (error) {
        ui.showToast(error.message, "error");
    }
});

document.querySelectorAll(".filters button").forEach(b => {
    b.addEventListener("click", () => {
        document.querySelectorAll(".filters button").forEach(x => x.classList.remove("active"));
        b.classList.add("active");
        currentFilter = b.dataset.filter;
        loadAndRender();
    });
});

// --- Тёмная тема ---
const themeToggle = document.getElementById("theme-toggle");

function applyTheme(theme) {
    if (theme === "dark") {
        document.body.classList.add("dark");
        themeToggle.textContent = "☀️";
    } else {
        document.body.classList.remove("dark");
        themeToggle.textContent = "🌙";
    }
}

themeToggle.addEventListener("click", () => {
    const isDark = document.body.classList.contains("dark");
    const newTheme = isDark ? "light" : "dark";
    localStorage.setItem("theme", newTheme);
    applyTheme(newTheme);
});

// При загрузке страницы применяем сохраненную тему
applyTheme(localStorage.getItem("theme") || "light");

// --- Запуск ---
checkAuth();