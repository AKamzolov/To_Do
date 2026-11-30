const API = window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost"
    ? "http://127.0.0.1:8000"
    : "https://to-do-mels.onrender.com"; // замените на реальный URL

const list = document.getElementById("task-list");
const empty = document.getElementById("empty");
const form = document.getElementById("task-form");
const counter = document.getElementById("counter");

let currentFilter = "all";

async function loadTasks() {
    const res = await fetch(`${API}/tasks/`);
    const tasks = await res.json();

    // счётчик
    const active = tasks.filter(t => !t.completed).length;
    const done = tasks.filter(t => t.completed).length;
    counter.textContent = `Всего: ${tasks.length} · Активных: ${active} · Выполнено: ${done}`;

    // фильтрация
    const visible = tasks.filter(t => {
        if (currentFilter === "active") return !t.completed;
        if (currentFilter === "done") return t.completed;
        return true;
    });

    list.innerHTML = "";
    empty.classList.toggle("hidden", visible.length > 0);

    visible.forEach(t => {
        const li = document.createElement("li");
        if (t.completed) li.classList.add("done");

        li.innerHTML = `
            <div class="task-info">
                <div class="title">${t.title}</div>
                ${t.description ? `<div class="desc">${t.description}</div>` : ""}
            </div>
            <div class="actions">
                ${!t.completed ? `<button title="Выполнено" data-action="complete" data-id="${t.id}">✅</button>` : ""}
                <button title="Редактировать" data-action="edit" data-id="${t.id}">✏️</button>
                <button title="Удалить" data-action="delete" data-id="${t.id}">🗑️</button>
            </div>
        `;
        list.appendChild(li);
    });
}

// --- Форма добавления ---
form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const title = document.getElementById("title").value.trim();
    const description = document.getElementById("description").value.trim();
    if (!title) return;

    await fetch(`${API}/tasks/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description: description || null }),
    });

    form.reset();
    loadTasks();
});

// --- Обработчик действий над задачей (complete / edit / delete) ---
list.addEventListener("click", async (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const id = btn.dataset.id;

    if (btn.dataset.action === "complete") {
        await fetch(`${API}/tasks/${id}/complete`, { method: "PATCH" });
        loadTasks();
    } else if (btn.dataset.action === "delete") {
        await fetch(`${API}/tasks/${id}`, { method: "DELETE" });
        loadTasks();
    } else if (btn.dataset.action === "edit") {
        const li = btn.closest("li");
        const titleEl = li.querySelector(".title");
        const newTitle = prompt("Новое название:", titleEl.textContent);
        if (newTitle && newTitle.trim() && newTitle.trim() !== titleEl.textContent) {
            await fetch(`${API}/tasks/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title: newTitle.trim() }),
            });
            loadTasks();      // ← перерисовка только если реально сохранили
        }
        return;               // ← выходим, чтобы не было двойного loadTasks
    }
});

// --- Фильтры ---
document.querySelectorAll(".filters button").forEach(b => {
    b.addEventListener("click", () => {
        document.querySelectorAll(".filters button").forEach(x => x.classList.remove("active"));
        b.classList.add("active");
        currentFilter = b.dataset.filter;
        loadTasks();
    });
});

loadTasks();