export const list = document.getElementById("task-list");
export const empty = document.getElementById("empty");
export const counter = document.getElementById("counter");

export function renderCounter(tasks) {
    const active = tasks.filter(t => !t.completed).length;
    const done = tasks.filter(t => t.completed).length;
    counter.textContent = `Всего: ${tasks.length} · Активных: ${active} · Выполнено: ${done}`;
}

export function renderTasks(tasks) {
    list.innerHTML = "";
    empty.classList.toggle("hidden", tasks.length > 0);

    tasks.forEach(t => {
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
// --- Уведомления (Тосты) ---
const toastContainer = document.getElementById("toast-container");

export function showToast(message, type = "info") {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;

    toastContainer.appendChild(toast);

    // Небольшая задержка, чтобы браузер успел применить стили и анимация сработала
    setTimeout(() => toast.classList.add("show"), 10);

    // Удаляем через 3 секунды
    setTimeout(() => {
        toast.classList.remove("show");
        // Удаляем элемент из DOM после завершения анимации
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}