const DEFAULT_STOP_TIME = '17:00';
let activeTab = 'time';

// --- Utility Functions ---

function getNextAlarmTime(timeString) {
    const [hours, minutes] = timeString.split(':');
    const now = new Date();
    const alarmTime = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        parseInt(hours),
        parseInt(minutes),
        0,
        0
    );

    if (alarmTime < now) {
        alarmTime.setDate(alarmTime.getDate() + 1);
    }
    return alarmTime.getTime();
}

function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2000);
}

function pad(n) {
    return String(n).padStart(2, '0');
}

/**
 * Given a duration in minutes, returns the calculated stop time as "HH:MM"
 * along with the decimal hours value.
 */
function calculateStopTime(minutes) {
    const now = new Date();
    const stopDate = new Date(now.getTime() + minutes * 60 * 1000);
    const stopTimeStr = pad(stopDate.getHours()) + ':' + pad(stopDate.getMinutes());
    const decimalHours = (minutes / 60).toFixed(2);
    return { stopTimeStr, decimalHours, stopDate };
}

function updateDurationPreview() {
    const preview = document.getElementById('durationPreview');
    const minutes = parseInt(document.getElementById('durationMinutes').value);

    if (!minutes || minutes <= 0) {
        preview.classList.remove('has-value');
        preview.innerHTML = 'Enter minutes to calculate stop time';
        return;
    }

    const { stopTimeStr, decimalHours } = calculateStopTime(minutes);
    preview.classList.add('has-value');
    preview.innerHTML =
        `${minutes} min = <span class="hours-value">${decimalHours} hrs</span><br>` +
        `Stop at <span class="stop-time-value">${stopTimeStr}</span>`;
}

function updateStatusDisplay() {
    chrome.storage.local.get(['stopTime', 'repeatDaily'], (result) => {
        const currentSetting = document.getElementById('currentSetting');
        currentSetting.textContent = result.stopTime || 'Not set';
        currentSetting.style.color = result.stopTime ? '#007bff' : '#6c757d';
        document.getElementById('repeatDaily').checked = !!result.repeatDaily;
    });

    chrome.alarms.get('stopTimer', (alarm) => {
        const nextAlarmElement = document.getElementById('nextAlarm');
        if (alarm) {
            const alarmTime = new Date(alarm.scheduledTime);
            nextAlarmElement.textContent = alarmTime.toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit'
            });
        } else {
            nextAlarmElement.textContent = 'No active alarm';
        }
    });
}

// --- Tab Switching ---

document.querySelectorAll('.tab').forEach((tab) => {
    tab.addEventListener('click', () => {
        activeTab = tab.dataset.tab;

        document.querySelectorAll('.tab').forEach((t) => t.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach((c) => c.classList.remove('active'));

        tab.classList.add('active');
        document.getElementById('tab-' + activeTab).classList.add('active');
    });
});

// --- Duration live preview ---

document.getElementById('durationMinutes').addEventListener('input', updateDurationPreview);

// --- Save ---

document.getElementById('save').addEventListener('click', () => {
    const repeatDaily = document.getElementById('repeatDaily').checked;
    let stopTime;

    if (activeTab === 'time') {
        stopTime = document.getElementById('stopTime').value;
        if (!stopTime) {
            showToast('⚠ Please pick a time first');
            return;
        }
    } else {
        const minutes = parseInt(document.getElementById('durationMinutes').value);
        if (!minutes || minutes <= 0) {
            showToast('⚠ Please enter a valid duration');
            return;
        }
        const { stopTimeStr } = calculateStopTime(minutes);
        stopTime = stopTimeStr;
    }

    chrome.storage.local.set({ stopTime, repeatDaily }, () => {
        chrome.alarms.create('stopTimer', {
            when: getNextAlarmTime(stopTime)
        });
        updateStatusDisplay();
        showToast('Saved ✓');
    });
});

// --- Reset ---

document.getElementById('reset').addEventListener('click', () => {
    chrome.storage.local.remove(['stopTime', 'repeatDaily'], () => {
        chrome.alarms.clear('stopTimer');
        document.getElementById('stopTime').value = DEFAULT_STOP_TIME;
        document.getElementById('durationMinutes').value = '';
        document.getElementById('repeatDaily').checked = false;
        updateDurationPreview();
        updateStatusDisplay();
        showToast('Reset ✓');
    });
});

// --- Initialize ---

chrome.storage.local.get(['stopTime', 'repeatDaily'], (result) => {
    document.getElementById('stopTime').value = result.stopTime || DEFAULT_STOP_TIME;
    document.getElementById('repeatDaily').checked = !!result.repeatDaily;
});

updateStatusDisplay();
