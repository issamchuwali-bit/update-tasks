// Notifications
class NotificationManager {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
        this.checkPermission();
        this.startChecking();
    }

    checkPermission() {
        if ('Notification' in window) {
            if (Notification.permission === 'default') {
                Notification.requestPermission();
            }
        }
    }

    showNotification(title, body) {
        if (Notification.permission === 'granted') {
            new Notification(title, { body });
        } else {
            // Fallback: on-screen alert
            this.showAlert(body);
        }
    }

    showAlert(message) {
        const alertDiv = document.createElement('div');
        alertDiv.className = 'alert';
        alertDiv.textContent = message;
        alertDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: red;
            color: white;
            padding: 1rem;
            border-radius: 4px;
            z-index: 1000;
            animation: fadeIn 0.3s;
        `;
        document.body.appendChild(alertDiv);
        setTimeout(() => {
            alertDiv.remove();
        }, 5000);
    }

    startChecking() {
        setInterval(() => {
            this.checkTasks();
        }, 60000); // Check every minute
    }

    checkTasks() {
        // Reload tasks from localStorage to get latest data
        this.tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
        
        const now = new Date();
        const currentTime = now.toTimeString().slice(0, 5);
        const currentDate = now.toISOString().split('T')[0];

        this.tasks.forEach(task => {
            if (task.date === currentDate) {
                if (task.startTime === currentTime) {
                    this.showNotification('Task Start Time', `Time to start: ${task.name}`);
                }
                if (task.endTime === currentTime) {
                    this.showNotification('Task End Time', `Time to finish: ${task.name}`);
                }
            }
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new NotificationManager();
});