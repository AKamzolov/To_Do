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