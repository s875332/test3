const form = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const formError = document.querySelector("#form-error");
const taskList = document.querySelector("#task-list");
const totalCount = document.querySelector("#total-count");
const remainingCount = document.querySelector("#remaining-count");
const focusTaskSelect = document.querySelector("#focus-task");
const timerReadout = document.querySelector("#timer-readout");
const timerStatus = document.querySelector("#timer-status");
const timerStartButton = document.querySelector("#timer-start");
const timerPauseButton = document.querySelector("#timer-pause");
const timerResumeButton = document.querySelector("#timer-resume");
const timerResetButton = document.querySelector("#timer-reset");
const modeButtons = document.querySelectorAll(".mode-button");

let tasks = [];
let nextTaskId = 1;
let selectedTaskId = "";
let selectedDurationMs = 25 * 60 * 1000;
let timerState = "idle";
let lockedTaskId = null;
let remainingMs = selectedDurationMs;
let startedAt = null;
let timerIntervalId = null;

function isTimerLocked() {
  return timerState === "running" || timerState === "paused";
}

function updateFocusTaskOptions() {
  const availableTasks = tasks.filter((task) => !task.completed);
  if (!availableTasks.some((task) => String(task.id) === selectedTaskId)) {
    selectedTaskId = "";
  }

  focusTaskSelect.replaceChildren();
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = availableTasks.length ? "請選擇未完成任務" : "沒有未完成任務";
  focusTaskSelect.append(placeholder);

  for (const task of availableTasks) {
    const option = document.createElement("option");
    option.value = String(task.id);
    option.textContent = task.text;
    focusTaskSelect.append(option);
  }

  focusTaskSelect.value = selectedTaskId;
  focusTaskSelect.disabled = isTimerLocked();
}

function formatTime(milliseconds) {
  const totalSeconds = Math.ceil(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function getCurrentRemainingMs() {
  if (timerState !== "running" || startedAt === null) return remainingMs;
  return Math.max(0, remainingMs - (Date.now() - startedAt));
}

function renderTimer() {
  timerReadout.textContent = formatTime(getCurrentRemainingMs());

  const statusText = {
    idle: "尚未開始",
    running: "專注中",
    paused: "已暫停",
    completed: "專注完成！本輪計時已結束。"
  };
  timerStatus.textContent = statusText[timerState];

  timerStartButton.hidden = timerState !== "idle";
  timerStartButton.disabled = !selectedTaskId;
  timerPauseButton.hidden = timerState !== "running";
  timerResumeButton.hidden = timerState !== "paused";
  timerResetButton.disabled = timerState === "idle";

  for (const button of modeButtons) {
    const isSelected = Number(button.dataset.duration) === selectedDurationMs;
    button.classList.toggle("is-selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
    button.disabled = isTimerLocked();
  }

  focusTaskSelect.disabled = isTimerLocked();
}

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
      checkbox.disabled = isTimerLocked() && task.id === lockedTaskId;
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
      deleteButton.disabled = isTimerLocked() && task.id === lockedTaskId;
      deleteButton.setAttribute("aria-label", `刪除「${task.text}」`);
      deleteButton.title = "刪除任務";
      deleteButton.innerHTML = "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 6h18\"></path><path d=\"M8 6V4h8v2\"></path><path d=\"m19 6-1 14H6L5 6\"></path><path d=\"M10 11v5M14 11v5\"></path></svg>";

      item.append(checkbox, text, deleteButton);
      taskList.append(item);
    }
  }

  totalCount.textContent = String(tasks.length);
  remainingCount.textContent = String(tasks.filter((task) => !task.completed).length);
  updateFocusTaskOptions();
  renderTimer();
}

function finishTimer() {
  window.clearInterval(timerIntervalId);
  timerIntervalId = null;
  remainingMs = 0;
  startedAt = null;
  timerState = "completed";
  lockedTaskId = null;
  renderTasks();
}

function updateTimer() {
  const currentRemainingMs = getCurrentRemainingMs();
  if (currentRemainingMs <= 0) {
    finishTimer();
    return;
  }

  timerReadout.textContent = formatTime(currentRemainingMs);
}

function startTimer() {
  if (timerState !== "idle" || !selectedTaskId) return;

  const selectedTask = tasks.find((task) => task.id === Number(selectedTaskId) && !task.completed);
  if (!selectedTask) {
    selectedTaskId = "";
    renderTasks();
    return;
  }

  lockedTaskId = selectedTask.id;
  remainingMs = selectedDurationMs;
  startedAt = Date.now();
  timerState = "running";
  timerIntervalId = window.setInterval(updateTimer, 250);
  renderTasks();
}

function pauseTimer() {
  if (timerState !== "running") return;

  remainingMs = getCurrentRemainingMs();
  if (remainingMs <= 0) {
    finishTimer();
    return;
  }

  window.clearInterval(timerIntervalId);
  timerIntervalId = null;
  startedAt = null;
  timerState = "paused";
  renderTasks();
}

function resumeTimer() {
  if (timerState !== "paused" || remainingMs <= 0) return;

  startedAt = Date.now();
  timerState = "running";
  timerIntervalId = window.setInterval(updateTimer, 250);
  renderTasks();
}

function resetTimer() {
  window.clearInterval(timerIntervalId);
  timerIntervalId = null;
  startedAt = null;
  lockedTaskId = null;
  timerState = "idle";
  remainingMs = selectedDurationMs;
  renderTasks();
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
  if (isTimerLocked() && task.id === lockedTaskId) {
    renderTasks();
    return;
  }

  task.completed = checkbox.checked;
  renderTasks();
});

taskList.addEventListener("click", (event) => {
  const button = event.target.closest('[data-action="delete"]');
  if (!button) return;

  const taskId = Number(button.dataset.taskId);
  if (isTimerLocked() && taskId === lockedTaskId) return;
  tasks = tasks.filter((task) => task.id !== taskId);
  renderTasks();
});

focusTaskSelect.addEventListener("change", () => {
  if (isTimerLocked()) {
    focusTaskSelect.value = String(lockedTaskId);
    return;
  }

  selectedTaskId = focusTaskSelect.value;
  renderTimer();
});

for (const button of modeButtons) {
  button.addEventListener("click", () => {
    if (isTimerLocked()) return;

    selectedDurationMs = Number(button.dataset.duration);
    remainingMs = selectedDurationMs;
    timerState = "idle";
    renderTasks();
  });
}

timerStartButton.addEventListener("click", startTimer);
timerPauseButton.addEventListener("click", pauseTimer);
timerResumeButton.addEventListener("click", resumeTimer);
timerResetButton.addEventListener("click", resetTimer);

renderTasks();
