
// ========================================
// CHRONO X - DIGITAL CLOCK
// ========================================

let is24Hour = false;

// Select HTML elements
const hoursElement = document.getElementById("hours");
const minutesElement = document.getElementById("minutes");
const secondsElement = document.getElementById("seconds");
const periodElement = document.getElementById("period");

const dayElement = document.getElementById("day");
const dateElement = document.getElementById("date");
const greetingElement = document.getElementById("greeting");

const progressRing = document.getElementById("progressRing");
const formatDisplay = document.getElementById("formatDisplay");

const format12 = document.getElementById("format12");
const format24 = document.getElementById("format24");


// ========================================
// CIRCULAR PROGRESS RING
// ========================================

const radius = 140;
const circumference = 2 * Math.PI * radius;

progressRing.style.strokeDasharray = circumference;


// ========================================
// UPDATE CLOCK FUNCTION
// ========================================

function updateClock() {

    const now = new Date();

    let hours = now.getHours();
    const minutes = now.getMinutes();
    const seconds = now.getSeconds();

    const currentHour = hours;

    let period = hours >= 12 ? "PM" : "AM";


    // Convert to 12-hour format

    if (!is24Hour) {

        hours = hours % 12 || 12;

        periodElement.textContent = period;
        periodElement.style.display = "inline";

    } else {

        periodElement.style.display = "none";

    }


    // Display time

    hoursElement.textContent = String(hours).padStart(2, "0");

    minutesElement.textContent = String(minutes).padStart(2, "0");

    secondsElement.textContent = String(seconds).padStart(2, "0");


    // Display day

    dayElement.textContent = now.toLocaleDateString("en-IN", {
        weekday: "long"
    }).toUpperCase();


    // Display date

    dateElement.textContent = now.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    }).toUpperCase();


    // Dynamic greeting

    if (currentHour >= 5 && currentHour < 12) {

        greetingElement.textContent = "Good Morning";

    } else if (currentHour >= 12 && currentHour < 17) {

        greetingElement.textContent = "Good Afternoon";

    } else if (currentHour >= 17 && currentHour < 21) {

        greetingElement.textContent = "Good Evening";

    } else {

        greetingElement.textContent = "Good Night";

    }


    // Update circular seconds progress

    const progress = seconds / 60;

    const offset = circumference - progress * circumference;

    progressRing.style.strokeDashoffset = offset;

}


// ========================================
// 12-HOUR FORMAT
// ========================================

format12.addEventListener("click", function () {

    is24Hour = false;

    formatDisplay.textContent = "12H";

    format12.classList.add("active");

    format24.classList.remove("active");

    updateClock();

});


// ========================================
// 24-HOUR FORMAT
// ========================================

format24.addEventListener("click", function () {

    is24Hour = true;

    formatDisplay.textContent = "24H";

    format24.classList.add("active");

    format12.classList.remove("active");

    updateClock();

});


// ========================================
// START DIGITAL CLOCK
// ========================================

updateClock();

setInterval(updateClock, 1000);

// ========================================
// DYNAMIC THEME SWITCHER
// ========================================

const themeBtn = document.getElementById("themeBtn");

const themes = [
    "cyan",
    "purple",
    "blue",
    "red"
];

let currentTheme = 0;


// Apply Default Theme

document.body.dataset.theme = themes[currentTheme];


// Change Theme On Button Click

themeBtn.addEventListener("click", function () {

    currentTheme = (currentTheme + 1) % themes.length;

    document.body.dataset.theme = themes[currentTheme];

});

// ========================================
// FULLSCREEN MODE
// ========================================

const fullscreenBtn =
    document.getElementById("fullscreenBtn");

fullscreenBtn.addEventListener("click", async function () {

    try {

        if (!document.fullscreenElement) {

            await document.documentElement.requestFullscreen();

        } else {

            await document.exitFullscreen();

        }

    } catch (error) {

        console.error("Fullscreen error:", error);

    }

});


// Update Button Text

document.addEventListener("fullscreenchange", function () {

    fullscreenBtn.textContent = document.fullscreenElement
        ? "EXIT FULLSCREEN"
        : "FULLSCREEN";

});


// ========================================
// ALARM CLOCK FUNCTIONALITY
// ========================================

const alarmInput = document.getElementById("alarmTime");

const setAlarmBtn = document.getElementById("setAlarmBtn");

const cancelAlarmBtn = document.getElementById("cancelAlarmBtn");

const alarmStatus = document.getElementById("alarmStatus");

let alarmTarget = null;
let alarmSoundInterval = null;
let audioContext = null;


// ========================================
// SET ALARM
// ========================================

setAlarmBtn.addEventListener("click", async function () {

    if (!alarmInput.value) {

        alert("Please select an alarm time!");

        return;
    }

    stopAlarmSound();

    // Prepare browser audio

    try {

        if (!audioContext) {
            audioContext = new AudioContext();
        }

        await audioContext.resume();

    } catch (error) {

        console.error("Audio unavailable:", error);

    }

    const [hours, minutes] = alarmInput.value
        .split(":")
        .map(Number);

    alarmTarget = new Date();

    alarmTarget.setHours(hours, minutes, 0, 0);

    // Schedule for tomorrow if time has passed

    if (alarmTarget <= new Date()) {

        alarmTarget.setDate(alarmTarget.getDate() + 1);

    }

    alarmStatus.textContent =
        "ALARM SET FOR " +
        alarmTarget.toLocaleString("en-IN", {
            weekday: "short",
            hour: "2-digit",
            minute: "2-digit"
        });

    alarmStatus.className = "alarm-active";

});


// ========================================
// GENERATE ALARM SOUND
// ========================================

function playAlarmSound() {

    if (!audioContext ||
        audioContext.state !== "running") {
        return;
    }

    const oscillator = audioContext.createOscillator();

    const gain = audioContext.createGain();

    oscillator.connect(gain);

    gain.connect(audioContext.destination);

    oscillator.type = "sine";

    oscillator.frequency.value = 880;

    gain.gain.value = 0.15;

    oscillator.start();

    oscillator.stop(audioContext.currentTime + 0.4);

}


// ========================================
// CHECK ALARM TIME
// ========================================

function checkAlarm() {

    if (alarmTarget && new Date() >= alarmTarget) {

        alarmTarget = null;

        alarmStatus.textContent =
            "ALARM RINGING!";

        alarmStatus.className = "alarm-ringing";

        playAlarmSound();

        alarmSoundInterval = setInterval(
            playAlarmSound,
            1000
        );

    }

}

setInterval(checkAlarm, 1000);


// ========================================
// STOP ALARM SOUND
// ========================================

function stopAlarmSound() {

    clearInterval(alarmSoundInterval);

    alarmSoundInterval = null;

}


// ========================================
// CANCEL ALARM
// ========================================

cancelAlarmBtn.addEventListener("click", function () {

    alarmTarget = null;

    stopAlarmSound();

    alarmInput.value = "";

    alarmStatus.textContent = "NO ACTIVE ALARM";

    alarmStatus.className = "";

});

// ========================================
// STOPWATCH FUNCTIONALITY
// ========================================

const stopwatchTime =
    document.getElementById("stopwatchTime");

const stopwatchMs =
    document.getElementById("stopwatchMs");

const stopwatchStatus =
    document.getElementById("stopwatchStatus");

const startStopwatch =
    document.getElementById("startStopwatch");

const pauseStopwatch =
    document.getElementById("pauseStopwatch");

const resetStopwatch =
    document.getElementById("resetStopwatch");

const lapStopwatch =
    document.getElementById("lapStopwatch");

const lapList = document.getElementById("lapList");

const lapCount = document.getElementById("lapCount");


let stopwatchRunning = false;
let stopwatchStartTime = 0;
let elapsedTime = 0;
let stopwatchFrame = null;

let lapNumber = 0;
let previousLapTime = 0;


// ========================================
// GET ELAPSED TIME
// ========================================

function getStopwatchElapsed() {

    if (stopwatchRunning) {

        return elapsedTime +
            (performance.now() - stopwatchStartTime);

    }

    return elapsedTime;
}


// ========================================
// FORMAT STOPWATCH TIME
// ========================================

function formatStopwatchTime(time) {

    const hours = Math.floor(time / 3600000);

    const minutes = Math.floor(
        (time / 60000) % 60
    );

    const seconds = Math.floor(
        (time / 1000) % 60
    );

    const milliseconds = Math.floor(
        (time % 1000) / 10
    );

    return {
        hours: String(hours).padStart(2, "0"),
        minutes: String(minutes).padStart(2, "0"),
        seconds: String(seconds).padStart(2, "0"),
        ms: String(milliseconds).padStart(2, "0")
    };

}


// ========================================
// UPDATE STOPWATCH DISPLAY
// ========================================

function updateStopwatch() {

    const time = formatStopwatchTime(
        getStopwatchElapsed()
    );

    stopwatchTime.textContent =
        `${time.hours}:${time.minutes}:${time.seconds}`;

    stopwatchMs.textContent = `.${time.ms}`;

    if (stopwatchRunning) {

        stopwatchFrame =
            requestAnimationFrame(updateStopwatch);

    }

}


// ========================================
// UPDATE BUTTON STATES
// ========================================

function updateStopwatchButtons() {

    startStopwatch.disabled = stopwatchRunning;

    pauseStopwatch.disabled = !stopwatchRunning;

    lapStopwatch.disabled = !stopwatchRunning;

}


// ========================================
// START / RESUME STOPWATCH
// ========================================

startStopwatch.addEventListener("click", function () {

    if (stopwatchRunning) return;

    stopwatchStartTime = performance.now();

    stopwatchRunning = true;

    stopwatchStatus.textContent = "STOPWATCH RUNNING";

    stopwatchStatus.style.color = "#75ffb6";

    updateStopwatchButtons();

    updateStopwatch();

});


// ========================================
// PAUSE STOPWATCH
// ========================================

pauseStopwatch.addEventListener("click", function () {

    if (!stopwatchRunning) return;

    elapsedTime = getStopwatchElapsed();

    stopwatchRunning = false;

    cancelAnimationFrame(stopwatchFrame);

    stopwatchStatus.textContent = "STOPWATCH PAUSED";

    stopwatchStatus.style.color = "#ffb347";

    startStopwatch.textContent = "RESUME";

    updateStopwatchButtons();

    updateStopwatch();

});


// ========================================
// RESET STOPWATCH
// ========================================

resetStopwatch.addEventListener("click", function () {

    stopwatchRunning = false;

    cancelAnimationFrame(stopwatchFrame);

    elapsedTime = 0;

    stopwatchStartTime = 0;

    lapNumber = 0;

    previousLapTime = 0;

    startStopwatch.textContent = "START";

    stopwatchStatus.textContent = "READY TO START";

    stopwatchStatus.style.color =
        "var(--secondary-text)";

    lapCount.textContent = "0 RECORDS";

    lapList.innerHTML =
        '<p class="empty-laps">NO LAP RECORDS</p>';

    updateStopwatchButtons();

    updateStopwatch();

});


// ========================================
// RECORD LAP
// ========================================

lapStopwatch.addEventListener("click", function () {

    if (!stopwatchRunning) return;

    const currentElapsed = getStopwatchElapsed();

    const lapDuration =
        currentElapsed - previousLapTime;

    previousLapTime = currentElapsed;

    lapNumber++;

    const lapTime = formatStopwatchTime(lapDuration);

    const totalTime = formatStopwatchTime(currentElapsed);

    if (lapNumber === 1) {

        lapList.innerHTML = "";

    }

    const lapRecord = document.createElement("div");

    lapRecord.className = "lap-record";

    lapRecord.innerHTML = `

        <span class="lap-number">
            LAP ${String(lapNumber).padStart(2, "0")}
        </span>

        <span class="lap-time">
            ${lapTime.hours}:${lapTime.minutes}:${lapTime.seconds}.${lapTime.ms}
        </span>

        <span class="lap-total">
            ${totalTime.hours}:${totalTime.minutes}:${totalTime.seconds}.${totalTime.ms}
        </span>

    `;

    lapList.prepend(lapRecord);

    lapCount.textContent =
        `${lapNumber} ${lapNumber === 1 ? "RECORD" : "RECORDS"}`;

});


// Initialize Stopwatch

updateStopwatchButtons();

updateStopwatch();

// ========================================
// COUNTDOWN TIMER FUNCTIONALITY
// ========================================

const timerHours =
    document.getElementById("timerHours");

const timerMinutes =
    document.getElementById("timerMinutes");

const timerSeconds =
    document.getElementById("timerSeconds");

const timerDisplay =
    document.getElementById("timerDisplay");

const timerStatus =
    document.getElementById("timerStatus");

const timerPercentage =
    document.getElementById("timerPercentage");

const timerProgressRing =
    document.getElementById("timerProgressRing");

const startTimer =
    document.getElementById("startTimer");

const pauseTimer =
    document.getElementById("pauseTimer");

const resetTimer =
    document.getElementById("resetTimer");

const timerPresets =
    document.querySelectorAll(".timer-presets button");

const timerCircle =
    document.querySelector(".timer-circle");

const timerInputs = [
    timerHours,
    timerMinutes,
    timerSeconds
];


// ========================================
// TIMER VARIABLES
// ========================================

let totalTimerTime = 300000;
let remainingTimerTime = 300000;

let timerEndTime = 0;
let timerInterval = null;

let timerRunning = false;
let timerPaused = false;

let timerSoundInterval = null;

const timerCircumference = 2 * Math.PI * 140;

timerProgressRing.style.strokeDasharray =
    timerCircumference;


// ========================================
// READ CUSTOM TIMER INPUT
// ========================================

function getTimerInput() {

    const hours = Math.min(
        99,
        Math.max(0, Math.floor(Number(timerHours.value) || 0))
    );

    const minutes = Math.min(
        59,
        Math.max(0, Math.floor(Number(timerMinutes.value) || 0))
    );

    const seconds = Math.min(
        59,
        Math.max(0, Math.floor(Number(timerSeconds.value) || 0))
    );

    return (
        hours * 3600 +
        minutes * 60 +
        seconds
    ) * 1000;

}


// ========================================
// UPDATE TIMER DISPLAY
// ========================================

function updateTimerDisplay() {

    const totalSeconds = Math.ceil(
        remainingTimerTime / 1000
    );

    const hours = Math.floor(
        totalSeconds / 3600
    );

    const minutes = Math.floor(
        (totalSeconds % 3600) / 60
    );

    const seconds = totalSeconds % 60;

    timerDisplay.textContent =
        `${String(hours).padStart(2, "0")}:` +
        `${String(minutes).padStart(2, "0")}:` +
        `${String(seconds).padStart(2, "0")}`;

    const progress = totalTimerTime > 0
        ? remainingTimerTime / totalTimerTime
        : 0;

    timerPercentage.textContent =
        `${Math.round(progress * 100)}%`;

    timerProgressRing.style.strokeDashoffset =
        timerCircumference * (1 - progress);

}


// ========================================
// UPDATE BUTTON STATES
// ========================================

function updateTimerButtons() {

    startTimer.disabled = timerRunning;

    pauseTimer.disabled = !timerRunning;

    timerInputs.forEach(input => {

        input.disabled = timerRunning || timerPaused;

    });

    timerPresets.forEach(button => {

        button.disabled = timerRunning || timerPaused;

    });

}


// ========================================
// STOP TIMER SOUND
// ========================================

function stopTimerSound() {

    clearInterval(timerSoundInterval);

    timerSoundInterval = null;

}


// ========================================
// TIMER COMPLETED
// ========================================

function completeTimer() {

    clearInterval(timerInterval);

    timerRunning = false;
    timerPaused = false;

    remainingTimerTime = 0;

    timerStatus.textContent = "TIME IS UP!";

    timerStatus.style.color = "#ff496c";

    timerCircle.classList.add("timer-completed");

    startTimer.textContent = "START";

    // Reuse our existing alarm sound function

    stopTimerSound();

    playAlarmSound();

    timerSoundInterval = setInterval(
        playAlarmSound,
        1000
    );

    updateTimerDisplay();

    updateTimerButtons();

}


// ========================================
// COUNTDOWN LOGIC
// ========================================

function runTimer() {

    remainingTimerTime = Math.max(
        0,
        timerEndTime - Date.now()
    );

    updateTimerDisplay();

    if (remainingTimerTime <= 0) {

        completeTimer();

    }

}


// ========================================
// START / RESUME TIMER
// ========================================

startTimer.addEventListener("click", function () {

    if (timerRunning) return;

    stopTimerSound();

    timerCircle.classList.remove("timer-completed");

    if (!timerPaused) {

        totalTimerTime = getTimerInput();

        remainingTimerTime = totalTimerTime;

    }

    if (remainingTimerTime <= 0) {

        alert("Please enter a valid timer duration!");

        return;

    }

    // Enable audio using existing AudioContext

    try {

        if (!audioContext) {

            audioContext = new AudioContext();

        }

        audioContext.resume().catch(console.error);

    } catch (error) {

        console.error("Audio unavailable:", error);

    }

    timerEndTime = Date.now() + remainingTimerTime;

    timerRunning = true;
    timerPaused = false;

    timerStatus.textContent = "COUNTDOWN RUNNING";

    timerStatus.style.color = "#75ffb6";

    timerInterval = setInterval(runTimer, 100);

    updateTimerButtons();

    runTimer();

});


// ========================================
// PAUSE TIMER
// ========================================

pauseTimer.addEventListener("click", function () {

    if (!timerRunning) return;

    remainingTimerTime = Math.max(
        0,
        timerEndTime - Date.now()
    );

    if (remainingTimerTime <= 0) {

        completeTimer();

        return;

    }

    clearInterval(timerInterval);

    timerRunning = false;
    timerPaused = true;

    startTimer.textContent = "RESUME";

    timerStatus.textContent = "COUNTDOWN PAUSED";

    timerStatus.style.color = "#ffb347";

    updateTimerDisplay();

    updateTimerButtons();

});


// ========================================
// RESET TIMER
// ========================================

function resetCountdownTimer() {

    clearInterval(timerInterval);

    stopTimerSound();

    timerRunning = false;
    timerPaused = false;

    totalTimerTime = getTimerInput();

    remainingTimerTime = totalTimerTime;

    timerCircle.classList.remove("timer-completed");

    startTimer.textContent = "START";

    timerStatus.textContent = "READY TO START";

    timerStatus.style.color = "var(--secondary-text)";

    updateTimerDisplay();

    updateTimerButtons();

}

resetTimer.addEventListener(
    "click",
    resetCountdownTimer
);


// ========================================
// QUICK TIMER PRESETS
// ========================================

timerPresets.forEach(button => {

    button.addEventListener("click", function () {

        timerHours.value = 0;

        timerMinutes.value = this.dataset.minutes;

        timerSeconds.value = 0;

        resetCountdownTimer();

    });

});


// ========================================
// CUSTOM INPUT CHANGES
// ========================================

timerInputs.forEach(input => {

    input.addEventListener("input", function () {

        if (!timerRunning && !timerPaused) {

            resetCountdownTimer();

        }

    });

});


// Initialize Timer

resetCountdownTimer();


// ========================================
// NAVIGATION SYSTEM
// ========================================

const navButtons =
    document.querySelectorAll(".nav-btn");

const clockSection =
    document.querySelector(".clock-section");

const dateSection =
    document.querySelector(".date-section");

const alarmPanel =
    document.querySelector(".alarm-panel");

const stopwatchPanel =
    document.querySelector(".stopwatch-panel");

const timerPanel =
    document.querySelector(".timer-panel");

const globalTimeAlert =
    document.getElementById("globalTimeAlert");

let currentView = "clock";


// ========================================
// SWITCH SECTIONS
// ========================================

function showView(view) {

    currentView = view;

    // Display only selected section

    clockSection.hidden = view !== "clock";

    dateSection.hidden = view !== "clock";

    alarmPanel.hidden = view !== "alarm";

    stopwatchPanel.hidden = view !== "stopwatch";

    timerPanel.hidden = view !== "timer";


    // Show time format buttons only in clock

    format12.hidden = view !== "clock";

    format24.hidden = view !== "clock";


    // Update active navigation button

    navButtons.forEach(button => {

        const isActive =
            button.dataset.view === view;

        button.classList.toggle(
            "active",
            isActive
        );

        button.setAttribute(
            "aria-pressed",
            String(isActive)
        );

    });

}


// ========================================
// NAVIGATION CLICK EVENTS
// ========================================

navButtons.forEach(button => {

    button.addEventListener("click", function () {

        showView(this.dataset.view);

    });

});


// ========================================
// GLOBAL ALARM AND TIMER ALERTS
// ========================================

function updateGlobalTimeAlert() {

    const messages = [];

    if (alarmStatus.classList.contains("alarm-ringing")) {

        messages.push(
            "ALARM RINGING — Open Alarm to stop."
        );

    }

    if (timerCircle.classList.contains("timer-completed")) {

        messages.push(
            "TIME IS UP — Open Timer to reset."
        );

    }

    globalTimeAlert.textContent =
        messages.join(" | ");

}


// Observe alarm and timer status changes

const timeAlertObserver = new MutationObserver(
    updateGlobalTimeAlert
);

timeAlertObserver.observe(alarmStatus, {
    attributes: true,
    attributeFilter: ["class"]
});

timeAlertObserver.observe(timerCircle, {
    attributes: true,
    attributeFilter: ["class"]
});


// ========================================
// DEFAULT VIEW
// ========================================

showView("clock");

updateGlobalTimeAlert();

// ========================================
// LOCAL STORAGE - USER PREFERENCES
// ========================================


// Save User Preferences

function savePreferences() {

    const preferences = {

        theme: themes[currentTheme],

        timeFormat: is24Hour ? "24H" : "12H"

    };

    localStorage.setItem(
        "chronoXPreferences",
        JSON.stringify(preferences)
    );

}


// Load Saved Preferences

function loadPreferences() {

    const savedData = localStorage.getItem(
        "chronoXPreferences"
    );

    if (!savedData) return;

    try {

        const preferences = JSON.parse(savedData);


        // Restore Saved Theme

        const savedThemeIndex = themes.indexOf(
            preferences.theme
        );

        if (savedThemeIndex !== -1) {

            currentTheme = savedThemeIndex;

            document.body.dataset.theme =
                themes[currentTheme];

        }


        // Restore Saved Time Format

        is24Hour = preferences.timeFormat === "24H";

        formatDisplay.textContent =
            is24Hour ? "24H" : "12H";

        format12.classList.toggle(
            "active",
            !is24Hour
        );

        format24.classList.toggle(
            "active",
            is24Hour
        );

        updateClock();

    } catch (error) {

        console.error(
            "Unable to load preferences:",
            error
        );

    }

}


// Save Preferences When Theme Changes

themeBtn.addEventListener(
    "click",
    savePreferences
);


// Save Preferences When Format Changes

format12.addEventListener(
    "click",
    savePreferences
);

format24.addEventListener(
    "click",
    savePreferences
);


// Restore Preferences On Page Load

loadPreferences();


// ========================================
// KEYBOARD SHORTCUTS
// ========================================

document.addEventListener("keydown", function (event) {

    // Ignore shortcuts while entering data

    if (
        event.target.closest(
            "input, textarea, select, [contenteditable]"
        ) ||
        event.ctrlKey ||
        event.altKey ||
        event.metaKey ||
        event.repeat
    ) {
        return;
    }

    switch (event.key.toLowerCase()) {

        case "1":
            showView("clock");
            break;

        case "2":
            showView("alarm");
            break;

        case "3":
            showView("stopwatch");
            break;

        case "4":
            showView("timer");
            break;

        case "t":
            themeBtn.click();
            break;

        case "f":
            fullscreenBtn.click();
            break;

    }

});
