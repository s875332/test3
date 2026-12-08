const form = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const formError = document.querySelector("#form-error");
const taskList = document.querySelector("#task-list");
const totalCount = document.querySelector("#total-count");
const remainingCount = document.querySelector("#remaining-count");

let tasks = [];
let nextTaskId = 1;

function renderTasks() {
  taskList.replaceChildren();

  if (tasks.length === 0) {
    const emptyState = document.createElement("li");
    emptyState.className = "empty-state";
    emptyState.textContent = "目前沒有待辦事項";
    taskList.append(emptyState);
  } else {
    for (const task of tasks) {
      const item = document.createElement("li");
      item.className = "task-item";
      if (task.completed) item.classList.add("is-complete");

      const checkbox = document.createElement("input");
      checkbox.className = "task-checkbox";
      checkbox.type = "checkbox";
      checkbox.checked = task.completed;
      checkbox.dataset.action = "toggle";
      checkbox.dataset.taskId = String(task.id);
      checkbox.setAttribute(
        "aria-label",
        task.completed ? `將「${task.text}」恢復未完成` : `將「${task.text}」標記為完成`
      );

      const text = document.createElement("span");
      text.className = "task-text";
      text.textContent = task.text;

      const deleteButton = document.createElement("button");
      deleteButton.className = "delete-button";
      deleteButton.type = "button";
      deleteButton.dataset.action = "delete";
      deleteButton.dataset.taskId = String(task.id);
      deleteButton.setAttribute("aria-label", `刪除「${task.text}」`);
      deleteButton.title = "刪除任務";
      deleteButton.innerHTML = "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 6h18\"></path><path d=\"M8 6V4h8v2\"></path><path d=\"m19 6-1 14H6L5 6\"></path><path d=\"M10 11v5M14 11v5\"></path></svg>";

      item.append(checkbox, text, deleteButton);
      taskList.append(item);
    }
  }

  totalCount.textContent = String(tasks.length);
  remainingCount.textContent = String(tasks.filter((task) => !task.completed).length);
}

function clearFormError() {
  formError.textContent = "";
  formError.hidden = true;
  taskInput.removeAttribute("aria-invalid");
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = taskInput.value.trim();

  if (!text) {
    formError.textContent = "請輸入待辦事項內容。";
    formError.hidden = false;
    taskInput.setAttribute("aria-invalid", "true");
    taskInput.focus();
    return;
  }

  tasks.push({ id: nextTaskId, text, completed: false });
  nextTaskId += 1;
  taskInput.value = "";
  clearFormError();
  renderTasks();
  taskInput.focus();
});

taskInput.addEventListener("input", () => {
  if (taskInput.value.trim()) clearFormError();
});

taskList.addEventListener("change", (event) => {
  const checkbox = event.target.closest('[data-action="toggle"]');
  if (!checkbox) return;

  const task = tasks.find((item) => item.id === Number(checkbox.dataset.taskId));
  if (!task) return;

  task.completed = checkbox.checked;
  renderTasks();
});

taskList.addEventListener("click", (event) => {
  const button = event.target.closest('[data-action="delete"]');
  if (!button) return;

  const taskId = Number(button.dataset.taskId);
  tasks = tasks.filter((task) => task.id !== taskId);
  renderTasks();
});

renderTasks();
