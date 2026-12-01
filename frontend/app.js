import * as api from "./api.js";
import * as ui from "./ui.js";

const form = document.getElementById("task-form");
let currentFilter = "all";
let allTasks = []; // Храним все задачи в памяти для фильтрации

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
        console.error(error);
        ui.showToast("Не удалось загрузить задачи. Проверьте соединение.", "error");
    }
}

// Форма
form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const title = document.getElementById("title").value.trim();
    const description = document.getElementById("description").value.trim();
    if (!title) return;

    try {
        await api.createTask(title, description);
        form.reset();
        await loadAndRender();
    } catch (error) {
        ui.showToast(error.message, "error");
    }
});

// Действия над задачами
ui.list.addEventListener("click", async (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const id = btn.dataset.id;
    const action = btn.dataset.action;

    try {
        if (action === "complete") {
            await api.completeTask(id);
        } else if (action === "delete") {
            await api.deleteTask(id);
        } else if (action === "edit") {
            const li = btn.closest("li");
            const titleEl = li.querySelector(".title");
            const newTitle = prompt("Новое название:", titleEl.textContent);
            if (newTitle && newTitle.trim() && newTitle.trim() !== titleEl.textContent) {
                await api.updateTask(id, newTitle.trim());
            } else {
                return; // Отмена или пустая строка — выходим, ничего не обновляем
            }
        }
        await loadAndRender();
    } catch (error) {
        ui.showToast(error.message, "error");
    }
});

// Фильтры
document.querySelectorAll(".filters button").forEach(b => {
    b.addEventListener("click", () => {
        document.querySelectorAll(".filters button").forEach(x => x.classList.remove("active"));
        b.classList.add("active");
        currentFilter = b.dataset.filter;
        loadAndRender(); // Перерисовываем уже загруженные задачи (без нового запроса к API)
    });
});

// Первичная загрузка
loadAndRender();