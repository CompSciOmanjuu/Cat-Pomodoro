import * as THREE from "three";
import { SkyModule } from "./skyModule.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

// Task Manager DOM elements
const taskList = document.getElementById("taskList");
const newTaskInput = document.getElementById("newTask");
const addBtn = document.getElementById("addBtn");

// Task array to keep track of tasks
let tasks = [];

// Setting up the renderer + scene
const scene = new THREE.Scene();

const aspect = window.innerWidth / window.innerHeight;
const zoom = 200;
const camera = new THREE.OrthographicCamera( -aspect * zoom, aspect * zoom, zoom, -zoom );
// FOV, aspect ratio, near clipping plane, far clipping plane
camera.position.set(0, 0, 10);

const renderer = new THREE.WebGLRenderer();
renderer.setSize( window.innerWidth, window.innerHeight );
document.body.appendChild( renderer.domElement );

// Sounds
const rainAudio = new Audio("public/gentle-rain-07-437321.mp3");
rainAudio.loop = true;
rainAudio.volume = 0.4; 



// ------------------------------------- Adding 2D Elements to Scene


// Item Colors:
const wallColor = 0x6200B3;
const skyColor = 0x598DFF;
const deskColor = 0x3B0086;

// Creating BG Wall
const wallGeometry = new THREE.PlaneGeometry(800, 600);
const wallMaterial = new THREE.MeshBasicMaterial({
    color: wallColor
});
const wall = new THREE.Mesh(wallGeometry, wallMaterial);
wall.position.z = -10;

// Creating Outside Sky
// 

// const skyGeometry = new THREE.PlaneGeometry(350, 190);
// const skyMaterial = new THREE.MeshBasicMaterial({
//     color: skyColor
// });
// const sky = new THREE.Mesh(skyGeometry, skyMaterial);
// sky.position.z = -9;
// sky.position.y = +80;
// sky.position.x = +150;

const background = new THREE.Group();
background.add(wall);
scene.add (background);
const theSky = new SkyModule(background);


// Sky color picker
document.getElementById("skyColor").addEventListener("input", (e) => {
    theSky.setSkyColor(e.target.value);
});

// Cloud toggle
document.getElementById("cloudToggle").addEventListener("change", (e) => {
    theSky.setCloudsEnabled(e.target.checked);
});

// Cloud opacity
document.getElementById("cloudOpacity").addEventListener("input", (e) => {
    theSky.setCloudOpacity(parseFloat(e.target.value));
});

const settings = document.getElementById("settings");
const toggleBtn = document.getElementById("settingsToggle");

toggleBtn.addEventListener("click", () => {
    settings.classList.toggle("closed");
});

document.addEventListener("click", (e) => {
    if (!settings.contains(e.target) && e.target !== toggleBtn) {
        settings.classList.add("closed");
    }
});

function fadeIn(audio, target = 0.4) {
    audio.volume = 0;
    audio.play();

    const fade = setInterval(() => {
        if (audio.volume < target) {
            audio.volume += 0.02;
        } else {
            clearInterval(fade);
        }
    }, 50);
}

function fadeOut(audio) {
    const fade = setInterval(() => {
        if (audio.volume > 0.02) {
            audio.volume -= 0.02;
        } else {
            audio.pause();
            audio.currentTime = 0;
            clearInterval(fade);
        }
    }, 50);
}


document.getElementById("rainToggle").addEventListener("change", (e) => {
    const enabled = e.target.checked;

    theSky.setRainEnabled(enabled);

    if (enabled) {
        fadeIn(rainAudio, 0.4);
    } else {
        fadeOut(rainAudio);
    }

});


document.getElementById("rainVolume").addEventListener("input", (e) => {
    rainAudio.volume = parseFloat(e.target.value);
});

document.getElementById("windToggle").addEventListener("change", (e) => {
    theSky.setWindEnabled(e.target.checked);
});

document.getElementById("windStrength").addEventListener("input", (e) => {
    theSky.setWindStrength(parseFloat(e.target.value));
});



// Creating Desk Surface
const deskGeometry = new THREE.PlaneGeometry(800, 200);
const deskMaterial = new THREE.MeshBasicMaterial({ 
    color: deskColor
});
const desk = new THREE.Mesh(deskGeometry, deskMaterial);
desk.position.z = -5;
desk.position.y = -150;
scene.add(desk);

// Adding Cat to Scene
let cat = null;
const loader = new THREE.TextureLoader();
loader.load('public/catcat.PNG', texture => {
  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true
  });
  const geo = new THREE.PlaneGeometry(300, 300);
  cat = new THREE.Mesh(geo, mat);
  cat.position.set(+150, -30, -4);
  scene.add(cat);
});


// Window Resizing
window.addEventListener('resize', () => {
  const aspect = window.innerWidth / window.innerHeight;

  camera.left = -aspect * zoom;
  camera.right = aspect * zoom;
  camera.top = zoom;
  camera.bottom = -zoom;

  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

window.addEventListener('mousemove', (e) => {
  if (!cat) return;
    
  const x = (e.clientX / window.innerWidth) - 0.5;
  const y = (e.clientY / window.innerHeight) - 0.5;

  cat.position.x = (x * 20) + 150;
  desk.position.x  = x * 10;
  background.position.x = x * 5;

  cat.position.y = (y * 8) - 30;
  desk.position.y  = (y * 3) - 150;
  background.position.y = y * 2;
});


// -------------------------------------


function animate() {
    
    renderer.render( scene, camera );

    theSky.animate();

}

renderer.setAnimationLoop( animate );




// Task Manager Function
function addTask(taskText) {
    if (!taskText.trim()) return; // ignore empty tasks

    const task = {
        id: Date.now(), // unique id
        text: taskText
    };

    tasks.push(task);
    renderTasks();
}

function renderTasks() {
    taskList.innerHTML = "";

    tasks.forEach(task => {
        const li = document.createElement("li"); // li is scoped here
        li.textContent = task.text;

        // ✅ Add checkbox for marking task as done
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.addEventListener("change", () => {
            li.style.textDecoration = checkbox.checked ? "line-through" : "none";
        });
        li.prepend(checkbox); // prepend to li

        // Delete button
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "×";
        deleteBtn.style.marginLeft = "10px";
        deleteBtn.addEventListener("click", () => {
            deleteTask(task.id);
        });

        li.appendChild(deleteBtn);
        taskList.appendChild(li);
    });
}


function deleteTask(taskId) {
    tasks = tasks.filter(t => t.id !== taskId);
    renderTasks();
}

// Click "Add" button
addBtn.addEventListener("click", () => {
    addTask(newTaskInput.value);
    newTaskInput.value = ""; // clear input
});

// Press Enter in the input field
newTaskInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        addTask(newTaskInput.value);
        newTaskInput.value = "";
    }
});


function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function loadTasks() {
    const saved = JSON.parse(localStorage.getItem("tasks"));
    if (saved) {
        tasks = saved;
        renderTasks();
    }
}

loadTasks();


// Pomodoro -------------------------------

// Pomodoro state
const endSound = new Audio("public/chime.mp3");
endSound.volume = 0.5

let workDuration = 25 * 60;  // seconds
let breakDuration = 5 * 60;  // seconds
let remainingTime = 0;
let isWorking = true;
let timerInterval = null;

function formatTime(seconds) {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
}

function startPomodoro() {
    // Get user-selected times (in minutes)
    workDuration = parseInt(document.getElementById("workTime").value) * 60;
    breakDuration = parseInt(document.getElementById("breakTime").value) * 60;

    isWorking = true;
    remainingTime = workDuration;

    updateTimerDisplay();

    // Clear existing interval if any
    if (timerInterval) clearInterval(timerInterval);

    // Start the countdown
    timerInterval = setInterval(() => {
        remainingTime--;

        updateTimerDisplay();

        if (remainingTime <= 0) {
            clearInterval(timerInterval);

            // Play appropriate sound
            if (isWorking) {
                endSound.play();
                showNotification("Work session done! Time for a break.");
                isWorking = false;
                remainingTime = breakDuration;
            } else {
                endSound.play();
                showNotification("Break finished! Ready for the next work session?");
                isWorking = true;
                remainingTime = workDuration;
            }

            // Automatically restart countdown after updating remainingTime
            timerInterval = setInterval(() => {
                remainingTime--;
                updateTimerDisplay();

                if (remainingTime <= 0) {
                    clearInterval(timerInterval);
                    if (isWorking) {
                        endSound.play();
                        showNotification("Work session done! Time for a break.");
                        isWorking = false;
                        remainingTime = breakDuration;
                    } else {
                        endSound.play();
                        showNotification("Break finished! Ready for the next work session?");
                        isWorking = true;
                        remainingTime = workDuration;
                    }
                }
            }, 1000);
        }
    }, 1000);}

function updateTimerDisplay() {
    const display = document.getElementById("timerDisplay");
    display.textContent = formatTime(remainingTime);
}

document.getElementById("startPomodoro").addEventListener("click", startPomodoro);

const notification = document.getElementById("pomodoroNotification");
const notificationText = document.getElementById("notificationText");
const closeNotificationBtn = document.getElementById("closeNotification");

let timerPaused = false;

function showNotification(message) {
    timerPaused = true; // pause timer
    notificationText.textContent = message;
    notification.classList.add("show");
}

function hideNotification() {
    notification.classList.remove("show");
    timerPaused = false; // resume the timer
}

closeNotificationBtn.addEventListener("click", hideNotification);




