// Removed unused `action` parameter
// Resilient selector using `.cl-btn-danger` instead of exact class match
// Notification when no Clockify tab is found

chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === 'stopTimer') {
        triggerClockifyStop();

        // Re-schedule for tomorrow if repeat is enabled
        chrome.storage.local.get(['stopTime', 'repeatDaily'], (result) => {
            if (result.repeatDaily && result.stopTime) {
                const [hours, minutes] = result.stopTime.split(':');
                const tomorrow = new Date();
                tomorrow.setDate(tomorrow.getDate() + 1);
                tomorrow.setHours(parseInt(hours), parseInt(minutes), 0, 0);

                chrome.alarms.create('stopTimer', {
                    when: tomorrow.getTime()
                });
            } else {
                // One-time alarm — clean up
                chrome.storage.local.remove('stopTime', () => {
                    chrome.alarms.clear('stopTimer');
                });
            }
        });
    }
});

function triggerClockifyStop() {
    chrome.tabs.query({ url: "*://*.clockify.me/*" }, (tabs) => {
        if (tabs.length > 0) {
            chrome.scripting.executeScript({
                target: { tabId: tabs[0].id },
                func: () => {
                    const stopButton = document.querySelector('.cl-btn-danger');
                    if (stopButton) stopButton.click();
                }
            });
        } else {
            // Notify the user when no Clockify tab is open
            chrome.notifications.create('noTab', {
                type: 'basic',
                iconUrl: 'https://clockify.me/assets/images/clockify-logo.png',
                title: 'Clockify Automator',
                message: 'Could not stop timer — no Clockify tab is open.'
            });
        }
    });
}
