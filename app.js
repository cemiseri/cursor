const STORAGE_KEY = "todo.tasks.v1";

function loadTasksFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function saveTasksToStorage(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

let tasks = loadTasksFromStorage();

const formElement = document.getElementById("todo-form");
const inputElement = document.getElementById("todo-input");
const listElement = document.getElementById("todo-list");
const clearCompletedButton = document.getElementById("clear-completed");

function createId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function renderTasks() {
  listElement.innerHTML = "";
  for (const task of tasks) {
    const listItem = document.createElement("li");
    listItem.dataset.id = task.id;

    const label = document.createElement("label");
    label.className = "task";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed === true;
    checkbox.setAttribute("aria-label", "Tamamlandı");

    const textSpan = document.createElement("span");
    textSpan.textContent = task.text;
    if (task.completed) {
      textSpan.classList.add("completed");
    }

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete";
    deleteButton.textContent = "Sil";

    label.appendChild(checkbox);
    label.appendChild(textSpan);

    listItem.appendChild(label);
    listItem.appendChild(deleteButton);

    listElement.appendChild(listItem);
  }

  updateControls();
}

function updateControls() {
  const completedCount = tasks.filter(t => t.completed).length;
  clearCompletedButton.disabled = completedCount === 0;
  clearCompletedButton.textContent = completedCount > 0
    ? `Tamamlananları Sil (${completedCount})`
    : "Tamamlananları Sil";
}

function addTask(text) {
  const trimmed = text.trim();
  if (!trimmed) return;
  const newTask = { id: createId(), text: trimmed, completed: false };
  tasks.unshift(newTask);
  saveTasksToStorage(tasks);
  renderTasks();
}

function toggleTask(id) {
  tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
  saveTasksToStorage(tasks);
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasksToStorage(tasks);
  renderTasks();
}

function clearCompleted() {
  const hasCompleted = tasks.some(t => t.completed);
  if (!hasCompleted) return;
  tasks = tasks.filter(t => !t.completed);
  saveTasksToStorage(tasks);
  renderTasks();
}

formElement.addEventListener("submit", (event) => {
  event.preventDefault();
  addTask(inputElement.value);
  inputElement.value = "";
  inputElement.focus();
});

listElement.addEventListener("click", (event) => {
  const target = event.target;
  const listItem = target.closest("li");
  if (!listItem) return;
  const id = listItem.dataset.id;

  if (target.matches("input[type=checkbox]")) {
    toggleTask(id);
    return;
  }

  if (target.matches("button.delete")) {
    deleteTask(id);
    return;
  }
});

clearCompletedButton.addEventListener("click", clearCompleted);

renderTasks();