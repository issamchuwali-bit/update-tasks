// Reports and Charts
class ReportManager {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.renderCharts();
    }

    generateReport(type) {
        const now = new Date();
        let startDate, endDate;

        if (type === 'weekly') {
            startDate = new Date(now);
            startDate.setDate(now.getDate() - 7);
            endDate = now;
        } else if (type === 'monthly') {
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        }

        const filteredTasks = this.tasks.filter(task => {
            const taskDate = new Date(task.date);
            return taskDate >= startDate && taskDate <= endDate;
        });

        const total = filteredTasks.length;
        const completed = filteredTasks.filter(t => t.status === 'completed').length;
        const pending = total - completed;
        const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

        const reportOutput = document.getElementById('reportOutput');
        if (reportOutput) {
            reportOutput.innerHTML = `
                <h3>${type.charAt(0).toUpperCase() + type.slice(1)} Report</h3>
                <p>Total Tasks: ${total}</p>
                <p>Completed: ${completed}</p>
                <p>Pending: ${pending}</p>
                <p>Completion Rate: ${completionRate}%</p>
            `;
        }
    }

    renderCharts() {
        this.renderWeeklyChart();
        this.renderMonthlyChart();
        this.renderCategoryChart();
    }

    renderWeeklyChart() {
        const ctx = document.getElementById('weeklyChart');
        if (!ctx) return;

        const now = new Date();
        const labels = [];
        const completed = [];
        const pending = [];

        for (let i = 6; i >= 0; i--) {
            const date = new Date(now);
            date.setDate(now.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            labels.push(date.toLocaleDateString());

            const dayTasks = this.tasks.filter(t => t.date === dateStr);
            completed.push(dayTasks.filter(t => t.status === 'completed').length);
            pending.push(dayTasks.filter(t => t.status === 'pending').length);
        }

        new Chart(ctx, {
            type: 'bar',
            data: {
                labels,
                datasets: [
                    {
                        label: 'Completed',
                        data: completed,
                        backgroundColor: 'rgba(40, 167, 69, 0.6)',
                    },
                    {
                        label: 'Pending',
                        data: pending,
                        backgroundColor: 'rgba(255, 193, 7, 0.6)',
                    }
                ]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    renderMonthlyChart() {
        const ctx = document.getElementById('monthlyChart');
        if (!ctx) return;

        const now = new Date();
        const labels = [];
        const completed = [];
        const pending = [];

        for (let i = 5; i >= 0; i--) {
            const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const monthName = date.toLocaleString('default', { month: 'long' });
            labels.push(monthName);

            const monthTasks = this.tasks.filter(t => {
                const taskDate = new Date(t.date);
                return taskDate.getFullYear() === date.getFullYear() && taskDate.getMonth() === date.getMonth();
            });
            completed.push(monthTasks.filter(t => t.status === 'completed').length);
            pending.push(monthTasks.filter(t => t.status === 'pending').length);
        }

        new Chart(ctx, {
            type: 'line',
            data: {
                labels,
                datasets: [
                    {
                        label: 'Completed',
                        data: completed,
                        borderColor: 'rgba(40, 167, 69, 1)',
                        backgroundColor: 'rgba(40, 167, 69, 0.1)',
                    },
                    {
                        label: 'Pending',
                        data: pending,
                        borderColor: 'rgba(255, 193, 7, 1)',
                        backgroundColor: 'rgba(255, 193, 7, 0.1)',
                    }
                ]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    renderCategoryChart() {
        const ctx = document.getElementById('categoryChart');
        if (!ctx) return;

        const categories = [...new Set(this.tasks.map(t => t.category))];
        const data = categories.map(cat => this.tasks.filter(t => t.category === cat).length);

        new Chart(ctx, {
            type: 'pie',
            data: {
                labels: categories,
                datasets: [{
                    data,
                    backgroundColor: [
                        'rgba(255, 99, 132, 0.6)',
                        'rgba(54, 162, 235, 0.6)',
                        'rgba(255, 205, 86, 0.6)',
                        'rgba(75, 192, 192, 0.6)',
                        'rgba(153, 102, 255, 0.6)',
                    ],
                }]
            },
            options: {
                responsive: true,
            }
        });
    }

    setupEventListeners() {
        const generateReportBtn = document.getElementById('generateReport');
        if (generateReportBtn) {
            generateReportBtn.addEventListener('click', () => {
                const type = document.getElementById('reportType').value;
                this.generateReport(type);
            });
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new ReportManager();
});