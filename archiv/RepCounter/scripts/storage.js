// Applying the saved theme calls saveSettings() during initialization.
let settingsLoaded = false;
function saveSettings() {
    if (!settingsLoaded) return;
    localStorage.setItem('sound', soundIsOn);
    localStorage.setItem('theme', theme);
}

// main load-function:
function loadSettings() {
    // load Settings-Menu:
    loadSound();
    loadTheme();
    if (document.getElementById('soundOn')) loadLockedButtons();
    settingsLoaded = true;
}

function loadSound() {
    soundIsOn = !(localStorage.getItem('sound') === 'false'); //default setting NaN => sound On
}

function loadTheme() {
    theme = localStorage.getItem('theme');
    if(theme === "light") {
        applyLightTheme();
    } else {
        applyDarkTheme(); // if == dark or NaN => default is dark mode
    }
}

function loadLockedButtons(){
    if(soundIsOn) {
        document.getElementById("soundOn").classList.add('locked');
    } else {
        document.getElementById("soundOff").classList.add('locked');
    }

    if(theme === "dark") {
        document.getElementById("darkTheme").classList.add('locked');
    } else {
        document.getElementById("lightTheme").classList.add('locked');
    }

}

// still BUGGING #TODO
// function loadTimerData () {
//     currentTimer = JSON.parse(localStorage.getItem('timer')); // parse to JSON from string
//     timer = parseInt(currentTimer.timer);
//     seconds = parseInt(currentTimer.seconds);
//     minutes = parseInt(currentTimer.minutes);
//     timerStarted = currentTimer.timerStarted === 'true';
// }

function loadCounterData() {
    const display = document.getElementById('reps');
    if (!display) return;
    counter = parseInt(localStorage.getItem('counter'));
    if(isNaN(counter)) {
        counter = 0;
    }
    display.textContent = counter;
}
