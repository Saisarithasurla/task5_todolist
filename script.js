
// Get HTML elements
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");

const totalCount = document.getElementById("totalCount");
const pendingCount = document.getElementById("pendingCount");
const completedCount = document.getElementById("completedCount");

const emptyState = document.getElementById("emptyState");
const visibleCount = document.getElementById("visibleCount");
const progressText = document.getElementById("progressText");

const clearCompleted = document.getElementById("clearCompleted");
const currentDate = document.getElementById("currentDate");

const filterButtons = document.querySelectorAll(".filter-btn");

// Application state
let tasks = [];
let currentFilter = "all";

// Load tasks from Local Storage
function loadTasks() {
    try {
        const savedTasks = localStorage.getItem("taskflowTasks");
        const parsedTasks = savedTasks ? JSON.parse(savedTasks) : [];

        tasks = Array.isArray(parsedTasks)
            ? parsedTasks.filter(task =>
                task &&
                Number.isSafeInteger(task.id) &&
                typeof task.text === "string" &&
                typeof task.completed === "boolean"
            )
            : [];
    } catch (error) {
        console.error("Unable to load saved tasks:", error);
        tasks = [];
    }
}

// Save tasks to Local Storage
function saveTasks() {
    localStorage.setItem("taskflowTasks", JSON.stringify(tasks));
}

// Add a new task
taskForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const taskText = taskInput.value.trim();

    if (taskText === "") {
        taskInput.focus();
        return;
    }

    const newTask = {
        id: Date.now(),
        text: taskText,
        completed: false
    };

    tasks.unshift(newTask);

    saveTasks();
    renderTasks();

    taskInput.value = "";
    taskInput.focus();
});

// Render tasks on the page
function renderTasks() {
    taskList.innerHTML = "";

    // Calculate task counts
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;

    totalCount.textContent = total;
    pendingCount.textContent = pending;
    completedCount.textContent = completed;

    progressText.textContent =
        `${completed} of ${total} tasks completed`;

    // Filter tasks
    let filteredTasks = tasks;

    if (currentFilter === "active") {
        filteredTasks = tasks.filter(task => !task.completed);
    } else if (currentFilter === "completed") {
        filteredTasks = tasks.filter(task => task.completed);
    }

    visibleCount.textContent =
        `${filteredTasks.length} ${filteredTasks.length === 1 ? "task" : "tasks"}`;

    // Display empty state
    if (filteredTasks.length === 0) {
        emptyState.style.display = "block";

        if (tasks.length === 0) {
            emptyState.querySelector("h3").textContent = "No tasks yet";
            emptyState.querySelector("p").textContent =
                "Add your first task and start being productive!";
        } else if (currentFilter === "active") {
            emptyState.querySelector("h3").textContent = "All caught up!";
            emptyState.querySelector("p").textContent =
                "You don't have any pending tasks.";
        } else {
            emptyState.querySelector("h3").textContent = "No completed tasks";
            emptyState.querySelector("p").textContent =
                "Complete a task and it will appear here.";
        }
    } else {
        emptyState.style.display = "none";
    }

    // Create task elements
    filteredTasks.forEach(task => {
        const li = document.createElement("li");
        li.className = "task-item";

        if (task.completed) {
            li.classList.add("completed");
        }

        // Checkbox
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "task-checkbox";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", `Complete task: ${task.text}`);

        checkbox.addEventListener("change", function () {
            toggleTask(task.id);
        });

        // Task text
        const span = document.createElement("span");
        span.className = "task-text";
        span.textContent = task.text;

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.type = "button";
        deleteButton.textContent = "×";
        deleteButton.setAttribute("aria-label", `Delete task: ${task.text}`);

        deleteButton.addEventListener("click", function () {
            deleteTask(task.id);
        });

        li.append(checkbox, span, deleteButton);
        taskList.appendChild(li);
    });
}

// Mark task as completed or pending
function toggleTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;
    });

    saveTasks();
    renderTasks();
}

// Delete a task
function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    renderTasks();
}

// Filter button functionality
filterButtons.forEach(button => {
    button.addEventListener("click", function () {
        currentFilter = button.dataset.filter;

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        renderTasks();
    });
});

// Delete all completed tasks
clearCompleted.addEventListener("click", function () {
    tasks = tasks.filter(task => !task.completed);

    saveTasks();
    renderTasks();
});

// Display current date
function displayDate() {
    const today = new Date();

    currentDate.textContent = today.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

// Initialize application
loadTasks();
displayDate();
renderTasks();
