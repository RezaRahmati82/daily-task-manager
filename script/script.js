
//1.Dom Elements
const input = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const taskLength = document.querySelector(".task-length");
const taskDonLength = document.querySelector(".task-don-length");
const taskRemainingLength = document.querySelector(".task-remaining-length");
const form = document.querySelector(".input-section");
const filterButtons = document.querySelectorAll(".filter-button-section button");
const searchInput = document.getElementById("searchInput");
const bulkActions = document.querySelector(".bulk-actions");
const selectedTaskLength = document.querySelector(".selectedLength");
const deleteSelectedBtn = document.querySelector(".deleteSelectedBtn");
const selectAllCheckbox = document.getElementById("selectAllCheckbox");
const sortTask = document.getElementById("sortTask");
const taskDate = document.getElementById("taskDate");
const datePickerBtn = document.querySelector(".date-picker-btn");

datePickerBtn.addEventListener("click", () => {
    taskDate.showPicker();
});

searchInput.addEventListener("input", () => {
    renderTasks();
});

let currentSort = localStorage.getItem("currentSort") || "newest";
sortTask.value = currentSort;
let visibleTasks = [];
let selectedTask = [];
let editingTaskId = null;
let currentFilter = localStorage.getItem("currentFilter") || "all";

if (currentFilter === "true") {
    currentFilter = true;
} else if (currentFilter === "false") {
    currentFilter = false;
} else {
    currentFilter = "all";
}

//Data
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
renderTasks();

form.addEventListener("submit", function (event) {
    event.preventDefault();
    addTask();
});

deleteSelectedBtn.addEventListener("click", function () {
    tasks = tasks.filter(item => {
        return !(selectedTask.includes(item.id) && visibleTasks.some(task => task.id === item.id));
    });

    saveTasks();
    renderTasks();
});

sortTask.addEventListener("change", () => {
    currentSort = sortTask.value;
    localStorage.setItem("currentSort", currentSort);
    renderTasks();
});

selectAllCheckbox.addEventListener("change", (el) => {
    if (el.target.checked) {
        visibleTasks.forEach(element => {
            element.checkbox = true;

            if (!selectedTask.includes(element.id)) {
                selectedTask.push(element.id);
            }
        });
    } else {
        visibleTasks.forEach(element => {
            element.checkbox = false;
        });

        selectedTask = selectedTask.filter(item => {
            return !visibleTasks.some(element => element.id === item);
        });
    }

    selectedTaskLength.textContent = selectedTask.length;
    renderTasks();
    saveTasks();
});

taskList.addEventListener("keydown", (event) => {
    if (!event.target.matches(".edit-input")) return;

    const li = event.target.closest("li");
    if (!li) return;

    if (event.key === "Enter") {
        li.querySelector(".save-button").click();
    } else if (event.key === "Escape") {
        li.querySelector(".cancel-button").click();
    }
});

taskList.addEventListener("change", function (event) {
    if (!event.target.matches(".selected-checkbox")) return;

    const li = event.target.closest("li");
    if (!li) return;

    const id = Number(li.dataset.id);

    if (event.target.checked) {
        tasks.forEach(element => {
            if (element.id === id) {
                element.checkbox = true;
            }
        });

        if (!selectedTask.includes(id)) {
            selectedTask.push(id);
        }

        bulkActions.classList.add("activeCheck");
        selectedTaskLength.textContent = selectedTask.length;
    } else {
        tasks.forEach(element => {
            if (element.id === id) {
                element.checkbox = false;
            }
        });

        selectedTask = selectedTask.filter((item) => {
            return item !== id;
        });

        selectedTaskLength.textContent = selectedTask.length;

        if (!selectedTask.length) {
            bulkActions.classList.remove("activeCheck");
        }
    }

    saveTasks();

    selectAllCheckbox.checked = visibleTasks.length > 0 && visibleTasks.every(element => element.checkbox === true);
});

taskList.addEventListener("click", function (event) {
    const li = event.target.closest("li");
    if (!li) return;

    const id = Number(li.dataset.id);

    const task = tasks.find((item) => {
        return item.id === id;
    });

    if (event.target.closest(".delete-button")) {
        const newTask = tasks.filter((item) => {
            return item.id !== id;
        });

        tasks = newTask;

        saveTasks();
        renderTasks();
        return;
    }

    if (event.target.closest(".date-picker-btn")) {
        li.querySelector(".hidden-date").showPicker();
        return;
    }

    if (event.target.closest(".edit-button")) {
        editingTaskId = id;
        renderTasks();
        return;
    }

    if (event.target.closest(".save-button")) {
        if (!task) return;

        const editInput = li.querySelector(".edit-input");
        const newTitle = editInput.value.trim();
        const newDueDate = li.querySelector(".hidden-date").value;

        if (newTitle === "") {
            alert("Task title cannot be empty.");
            return;
        }

        if (!isValidDueDate(newDueDate)) {
            alert("Please select a valid future date and time.");
            return;
        }

        task.dueDate = newDueDate;
        task.title = newTitle;
        editingTaskId = null;

        saveTasks();
        renderTasks();
        return;
    }

    if (event.target.closest(".cancel-button")) {
        editingTaskId = null;
        renderTasks();
        return;
    }

    if (editingTaskId === id) return;
    if (event.target.closest("input")) return;
    if (!task) return;

    task.completed = !task.completed;

    saveTasks();
    renderTasks();
});

// UpDate Task
function updateTask() {
    const completedTasks = tasks.filter(item => item.completed);

    taskDonLength.textContent = completedTasks.length;
    taskLength.textContent = tasks.length;
    taskRemainingLength.textContent = tasks.length - completedTasks.length;
}

//Add Task
function addTask() {
    const taskText = input.value.trim();

    if (taskText === "") {
        alert("Please enter a task.");
        return;
    }

    if (!isValidDueDate(taskDate.value)) {
        alert("Please select a valid future date and time.");
        return;
    }

    const id = Date.now();

    const newTask = {
        id: id,
        title: taskText,
        completed: false,
        checkbox: false,
        createdAt: id,
        dueDate: taskDate.value
    };

    tasks.push(newTask);

    saveTasks();
    renderTasks();

    input.value = "";
    input.focus();
    taskDate.value = "";
}

//Creat Task
function createTask(title, completed, id, checkbox, dueDate) {
    //Creat li
    const li = document.createElement("li");
    li.dataset.id = id;
    taskList.appendChild(li);

    if (completed === true) {
        li.classList.add("completed");
    }

    if (editingTaskId === id) {
        const editInput = document.createElement("input");
        editInput.classList.add("input");
        editInput.classList.add("edit-input");

        editInput.value = title;
        li.appendChild(editInput);

        const editDateLabel = document.createElement("label");
        editDateLabel.classList.add("date-picker-btn");

        const editDateLabelIcon = document.createElement("i");
        editDateLabelIcon.classList.add("fa-solid");
        editDateLabelIcon.classList.add("fa-calendar-days");
        editDateLabel.appendChild(editDateLabelIcon);

        const editDate = document.createElement("input");
        editDate.type = "datetime-local";
        editDate.value = dueDate;
        editDate.classList.add("hidden-date");

        li.appendChild(editDateLabel);
        li.appendChild(editDate);

        const editButtonContiner = document.createElement("div");
        li.appendChild(editButtonContiner);

        editInput.focus();

        const saveButton = document.createElement("button");

        const saveButtonIcon = document.createElement("i");
        saveButtonIcon.classList.add("fa-solid");
        saveButtonIcon.classList.add("fa-floppy-disk");
        saveButton.appendChild(saveButtonIcon);

        saveButton.type = "button";
        saveButton.classList.add("save-button");
        editButtonContiner.appendChild(saveButton);

        const cancelButton = document.createElement("button");

        const cancelButtonIcon = document.createElement("i");
        cancelButtonIcon.classList.add("fa-solid");
        cancelButtonIcon.classList.add("fa-ban");
        cancelButton.appendChild(cancelButtonIcon);

        cancelButton.type = "button";
        cancelButton.classList.add("cancel-button");
        editButtonContiner.appendChild(cancelButton);
    } else {
        //Creat Element Title
        const selectedCheckbox = document.createElement("input");
        selectedCheckbox.classList.add("selected-checkbox");
        selectedCheckbox.checked = checkbox;
        li.appendChild(selectedCheckbox);

        const elementTitle = document.createElement("span");
        elementTitle.textContent = title;
        elementTitle.classList.add("task-title");
        li.appendChild(elementTitle);

        selectedCheckbox.type = "checkbox";

        let timerElement = document.createElement("span");
        timerElement.classList.add("task-timer");
        timerElement.dataset.id = id;
        timerElement.classList.add("timer-normal");
        li.appendChild(timerElement);

        if (completed === true) {
            timerElement.textContent = "Completed";
        } else if (!dueDate) {
            timerElement.textContent = "No deadline";
        } else {
            const timeResult = getRemainingTime(dueDate);
            const remainingTime = new Date(dueDate).getTime() - Date.now();

            timerElement.parentElement.classList.remove("timer-expired");
            timerElement.classList.remove(
                "timer-normal",
                "timer-warning"
            );

            if (timeResult === "invalid") {
                timerElement.textContent = "Invalid date";
                timerElement.classList.add("timer-normal");
            } else if (timeResult === null) {
                timerElement.textContent = "Overdue";
                timerElement.parentElement.classList.add("timer-expired");
            } else {
                timerElement.textContent = timeResult;

                if (remainingTime < 3600000) {
                    timerElement.classList.add("timer-warning");
                } else {
                    timerElement.classList.add("timer-normal");
                }
            }
        }

        //Creat Delete Button
        const buttonContiner = document.createElement("div");

        const deleteButton = document.createElement("button");
        const deleteButtonIcon = document.createElement("i");

        deleteButtonIcon.classList.add("fa-solid");
        deleteButtonIcon.classList.add("fa-trash-can");
        deleteButton.appendChild(deleteButtonIcon);

        deleteButton.type = "button";
        deleteButton.classList.add("delete-button");
        buttonContiner.appendChild(deleteButton);

        //Creat Edit Button
        const editButton = document.createElement("button");

        const editButtonIcon = document.createElement("i");
        editButtonIcon.classList.add("fa-solid");
        editButtonIcon.classList.add("fa-pen-to-square");
        editButton.appendChild(editButtonIcon);

        editButton.type = "button";
        editButton.classList.add("edit-button");
        buttonContiner.appendChild(editButton);

        li.appendChild(buttonContiner);
    }
}

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        filterButtons.forEach(item => {
            item.classList.remove("active-filter");
        });

        button.classList.add("active-filter");

        const filter = button.dataset.filter;

        if (filter === "all") {
            currentFilter = "all";
        } else {
            currentFilter = filter === "true";
        }

        localStorage.setItem("currentFilter", currentFilter);
        renderTasks();
    });
});

filterButtons.forEach(button => {
    button.classList.toggle(
        "active-filter",
        button.dataset.filter === String(currentFilter)
    );
});

function renderTasks() {
    selectedTask = tasks.filter(task => task.checkbox).map(task => task.id);

    selectedTaskLength.textContent = selectedTask.length;

    taskList.innerHTML = "";

    const searchText = searchInput.value.trim();

    const searchResults = tasks.filter(task => {
        const matchesFilter =
            currentFilter === "all" || task.completed === currentFilter;

        const matchesSearch = task.title
            .toLowerCase()
            .includes(searchText.toLowerCase());

        return matchesFilter && matchesSearch;
    });

    const sortedTasks = searchResults.slice();

    const sortFunctions = {
        newest: (a, b) => b.createdAt - a.createdAt,
        oldest: (a, b) => a.createdAt - b.createdAt,
        unfinished: (a, b) => Number(a.completed) - Number(b.completed)
    };

    sortedTasks.sort(sortFunctions[currentSort] || sortFunctions.newest);

    visibleTasks = sortedTasks;

    selectAllCheckbox.checked = visibleTasks.length > 0 && visibleTasks.every(element => element.checkbox === true);

    sortedTasks.forEach(({ title: taskTitle, completed: isCompleted, id: taskId, checkbox, dueDate: deadline }) => {
        createTask(taskTitle, isCompleted, taskId, checkbox, deadline);
    });

    if (selectedTask.length > 0) {
        bulkActions.classList.add("activeCheck");
    } else {
        bulkActions.classList.remove("activeCheck");
    }

    updateTask();
}

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function getRemainingTime(dueDate) {
    if (!dueDate) {
        return null;
    }

    const deadlineTime = new Date(dueDate).getTime();

    if (Number.isNaN(deadlineTime)) {
        return "invalid";
    }

    const remainingTime = deadlineTime - Date.now();

    if (remainingTime <= 0) {
        return null;
    }

    const days = Math.floor(remainingTime / 86400000);
    const daysHours = remainingTime % 86400000;

    const hours = Math.floor(daysHours / 3600000);
    const hoursMinutes = daysHours % 3600000;

    const minutes = Math.floor(hoursMinutes / 60000);
    const minutesSeconds = hoursMinutes % 60000;

    const seconds = Math.floor(minutesSeconds / 1000);

    const timeParts = [
        days > 0 ? `${days}d` : "",
        hours > 0 ? `${hours}h` : "",
        minutes > 0 ? `${minutes}m` : "",
        seconds > 0 ? `${seconds}s` : ""
    ];

    const message = timeParts.filter(Boolean).join(" ");

    return message || "Less than a second";
}

function isValidDueDate(dueDate) {
    if (!dueDate) {
        return true;
    }

    return new Date(dueDate).getTime() > Date.now();
}

setInterval(() => {
    const timers = document.querySelectorAll(".task-timer");

    const taskMap = new Map(
        tasks.map(task => [task.id, task])
    );

    timers.forEach(timer => {
        const id = Number(timer.dataset.id);
        const task = taskMap.get(id);

        timer.parentElement.classList.remove("timer-expired");

        timer.classList.remove(
            "timer-normal",
            "timer-warning"
        );

        if (!task) {
            return;
        }

        if (task.completed) {
            timer.textContent = "Completed";
            return;
        }

        const timeResult = getRemainingTime(task.dueDate);

        if (!task.dueDate) {
            timer.textContent = "No deadline";
        } else if (timeResult === "invalid") {
            timer.textContent = "Invalid date";
            timer.classList.add("timer-normal");
        } else if (timeResult === null) {
            timer.textContent = "Overdue";
            timer.parentElement.classList.add("timer-expired");
        } else {
            timer.textContent = timeResult;

            const remainingTime = new Date(task.dueDate).getTime() - Date.now();

            if (remainingTime < 3600000) {
                timer.classList.add("timer-warning");
            } else {
                timer.classList.add("timer-normal");
            }
        }
    });
}, 1000);
