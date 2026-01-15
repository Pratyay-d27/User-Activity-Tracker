// Theme Toggle
const themeBtn = document.getElementById("themeToggle");
themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark");
});



// State
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let timers = {};
let activeTask = null;

// DOM Elements
const taskList = document.getElementById("taskList");
const totalTimeEl = document.getElementById("totalTime");
const activeTaskEl = document.getElementById("activeTask");
const taskCountEl = document.getElementById("taskCount");
const progressBar = document.getElementById("progressBar");

const ctx = document
    .getElementById("activityChart")
    .getContext("2d");

const trendCtx = document
    .getElementById("trendChart")
    .getContext("2d");

let activityChart, trendChart;

/* Notification */
function notify(message) {
    const div = document.createElement("div");
    div.className = "notification";
    div.textContent = message;
    document.body.appendChild(div);

    setTimeout(() => div.remove(), 3000);
}

/* Confetti */
function celebrate() {
    confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
    });

    notify("🎉 Goal Reached! Great job!");
}

/* Drag & Drop */
let dragSrcEl = null;

function handleDragStart(e) {
    dragSrcEl = this;
    e.dataTransfer.effectAllowed = "move";
}

function handleDragOver(e) {
    if (e.preventDefault) e.preventDefault();
    return false;
}

function handleDrop(e) {
    if (dragSrcEl !== this) {
        const src = [...taskList.children].indexOf(dragSrcEl);
        const dest = [...taskList.children].indexOf(this);

        tasks.splice(dest, 0, tasks.splice(src, 1)[0]);
        updateUI();
    }
    return false;
}

/* Add Task */
function addTask() {
    const name = document.getElementById("taskName").value.trim();

    if (!name) {
        alert("Enter task name!");
        return;
    }

    tasks.push({ name, time: 0 });
    document.getElementById("taskName").value = "";
    updateUI();
}

/* Delete Task */
function deleteTask(i) {
    if (activeTask === i) stopTask(i);
    tasks.splice(i, 1);
    updateUI();
}

/* Start Task */
function startTask(i) {
    if (activeTask !== null) stopTask(activeTask);

    activeTask = i;
    tasks[i].active = true;

    timers[i] = setInterval(() => {
        tasks[i].time += 1;
        updateUI(false);

        if (tasks[i].time >= 7200) celebrate();
    }, 1000);

    updateUI();
}

/* Stop Task */
function stopTask(i) {
    clearInterval(timers[i]);
    tasks[i].active = false;
    activeTask = null;
    updateUI();
}

/* Format Time */
function formatTime(seconds) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;

    return `${h > 0 ? h + "h " : ""}${m > 0 ? m + "m " : ""}${s}s`;
}

/* Edit Time */
function editTime(i) {
    const newTime = prompt(
        "Enter time in seconds:",
        tasks[i].time
    );

    if (newTime !== null && !isNaN(newTime)) {
        tasks[i].time = parseInt(newTime);
        updateUI();
        notify(`Time updated for ${tasks[i].name}`);
    }
}

/* Update UI */
function updateUI(save = true) {
    taskList.innerHTML = "";
    let total = 0;

    tasks.forEach((task, i) => {
        total += task.time;

        const li = document.createElement("li");
        li.className = task.active ? "active" : "";
        li.setAttribute("draggable", "true");

        li.addEventListener("dragstart", handleDragStart);
        li.addEventListener("dragover", handleDragOver);
        li.addEventListener("drop", handleDrop);

        li.innerHTML = `
            <span ondblclick="editTime(${i})">
                ${task.name} - ${formatTime(task.time)}
            </span>
            <div>
                ${
                    task.active
                        ? `<button onclick="stopTask(${i})">Stop</button>`
                        : `<button onclick="startTask(${i})">Start</button>`
                }
                <button onclick="deleteTask(${i})">Delete</button>
            </div>
        `;

        taskList.appendChild(li);
    });

    totalTimeEl.textContent = formatTime(total);
    activeTaskEl.textContent =
        activeTask !== null ? tasks[activeTask].name : "None";
    taskCountEl.textContent = tasks.length;

    /* Progress */
    const progressPercent = Math.min(
        Math.round((total / 14400) * 100),
        100
    );

    progressBar.style.width = progressPercent + "%";
    progressBar.textContent = progressPercent + "%";

    progressBar.style.background =
        progressPercent > 50
            ? "linear-gradient(90deg,#00c9a7,#2575fc)"
            : "linear-gradient(90deg,#ee0979,#ff6a00)";

    /* Doughnut Chart */
    const labels = tasks.map((t) => t.name);
    const data = tasks.map((t) => t.time);

    if (activityChart) activityChart.destroy();

    activityChart = new Chart(ctx, {
        type: "doughnut",
        data: {
            labels,
            datasets: [
                {
                    label: "Time Spent",
                    data,
                    backgroundColor: [
                        "#ff6a00",
                        "#ee0979",
                        "#2575fc",
                        "#ff4d6d",
                        "#00c9a7",
                    ],
                },
            ],
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: "bottom",
                    labels: {
                        color: document.body.classList.contains("dark")
                            ? "#f0f2f5"
                            : "#333",
                    },
                },
            },
            animation: {
                animateScale: true,
                animateRotate: true,
            },
        },
    });

    /* Trend Chart */
    const trendLabels = [
        "Mon",
        "Tue",
        "Wed",
        "Thu",
        "Fri",
        "Sat",
        "Sun",
    ];

    const trendData = trendLabels.map(() =>
        Math.floor(Math.random() * 120)
    );

    if (trendChart) trendChart.destroy();

    trendChart = new Chart(trendCtx, {
        type: "bar",
        data: {
            labels: trendLabels,
            datasets: [
                {
                    label: "Time Spent (mins)",
                    data: trendData,
                    backgroundColor: "#ee0979",
                },
            ],
        },
        options: {
            responsive: true,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true } },
        },
    });

    if (save) {
        localStorage.setItem("tasks", JSON.stringify(tasks));
    }
}

/* Events */
document
    .getElementById("addTask")
    .addEventListener("click", addTask);

/* Init */
updateUI();
