// Task Manager
class TaskManager {
    constructor() {
        this.tasks = [];
        this.categories = ['Work Tasks', 'Daily Life Tasks', 'Weekly Work Tasks', 'Monthly Work Tasks', 'Monthly Self Tasks'];
        this.editingTaskId = null;
        this.loadData();
        this.init();
    }

    init() {
        this.renderCategories();
        this.renderTasks();
        this.setupEventListeners();
        this.updateDashboard();
    }

    loadData() {
        // Using localStorage for demo
        const tasks = localStorage.getItem('tasks');
        if (tasks) {
            this.tasks = JSON.parse(tasks);
        }
        const categories = localStorage.getItem('categories');
        if (categories) {
            this.categories = JSON.parse(categories);
        }

        // Firebase version would load from Firestore
    }

    saveData() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
        localStorage.setItem('categories', JSON.stringify(this.categories));
        // Firebase: save to Firestore
    }

    addTask(name, startTime, endTime, date, category, priority) {
        const task = {
            id: Date.now(),
            name,
            startTime,
            endTime,
            date,
            category,
            priority,
            status: 'pending',
            createdAt: new Date().toISOString()
        };
        this.tasks.push(task);
        this.saveData();
        this.renderTasks();
        this.updateDashboard();
    }

    editTask(id, updates) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            Object.assign(task, updates);
            this.saveData();
            this.renderTasks();
            this.updateDashboard();
        }
    }

    deleteTask(id) {
        this.tasks = this.tasks.filter(t => t.id !== id);
        this.saveData();
        this.renderTasks();
        this.updateDashboard();
    }

    toggleComplete(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.status = task.status === 'completed' ? 'pending' : 'completed';
            this.saveData();
            this.renderTasks();
            this.updateDashboard();
        }
    }

    addCategory(name) {
        if (!this.categories.includes(name)) {
            this.categories.push(name);
            this.saveData();
            this.renderCategories();
        }
    }

    renderCategories() {
        const categoryList = document.getElementById('categoryList');
        const taskCategory = document.getElementById('taskCategory');
        const filterCategory = document.getElementById('filterCategory');

        if (categoryList) {
            categoryList.innerHTML = '';
            this.categories.forEach(cat => {
                const li = document.createElement('li');
                li.className = 'category-item';
                li.textContent = cat;
                li.addEventListener('click', () => this.filterByCategory(cat));
                categoryList.appendChild(li);
            });
        }

        if (taskCategory) {
            taskCategory.innerHTML = '';
            this.categories.forEach(cat => {
                const option = document.createElement('option');
                option.value = cat;
                option.textContent = cat;
                taskCategory.appendChild(option);
            });
        }

        if (filterCategory) {
            filterCategory.innerHTML = '<option value="">All Categories</option>';
            this.categories.forEach(cat => {
                const option = document.createElement('option');
                option.value = cat;
                option.textContent = cat;
                filterCategory.appendChild(option);
            });
        }
    }

    renderTasks(filteredTasks = null) {
        const taskList = document.getElementById('taskList');
        if (!taskList) return;

        const tasksToRender = filteredTasks || this.tasks;
        taskList.innerHTML = '';

        tasksToRender.forEach(task => {
            const card = document.createElement('div');
            card.className = 'task-card';
            card.innerHTML = `
                <div class="task-info">
                    <div class="task-time">${task.startTime} - ${task.endTime} | ${task.date}</div>
                    <div class="task-name ${task.status === 'completed' ? 'completed' : ''}">${task.name}</div>
                    <div class="task-category">${task.category}</div>
                    <div class="task-priority" style="color: ${this.getPriorityColor(task.priority)}">${task.priority}</div>
                </div>
                <div class="task-actions">
                    <button class="complete-btn">${task.status === 'completed' ? 'Undo' : 'Complete'}</button>
                    <button class="edit-btn">Edit</button>
                    <button class="delete-btn">Delete</button>
                </div>
            `;

            card.querySelector('.complete-btn').addEventListener('click', () => this.toggleComplete(task.id));
            card.querySelector('.edit-btn').addEventListener('click', () => this.startEditTask(task.id));
            card.querySelector('.delete-btn').addEventListener('click', () => this.deleteTask(task.id));

            taskList.appendChild(card);
        });
    }

    getPriorityColor(priority) {
        switch (priority) {
            case 'high': return 'red';
            case 'medium': return 'orange';
            case 'low': return 'green';
            default: return 'black';
        }
    }

    startEditTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) return;

        this.editingTaskId = id;

        // Load task data into form
        document.getElementById('taskName').value = task.name;
        document.getElementById('startTime').value = task.startTime;
        document.getElementById('endTime').value = task.endTime;
        document.getElementById('taskDate').value = task.date;
        document.getElementById('taskCategory').value = task.category;
        document.getElementById('taskPriority').value = task.priority;

        // Change button text
        document.getElementById('addTaskBtn').textContent = 'Update Task';
    }

    filterByCategory(category) {
        const filtered = this.tasks.filter(t => t.category === category);
        this.renderTasks(filtered);
    }

    searchAndFilter() {
        const searchTerm = document.getElementById('searchInput').value.toLowerCase();
        const categoryFilter = document.getElementById('filterCategory').value;
        const statusFilter = document.getElementById('filterStatus').value;
        const dateFilter = document.getElementById('filterDate').value;

        let filtered = this.tasks.filter(task => {
            const matchesSearch = task.name.toLowerCase().includes(searchTerm);
            const matchesCategory = !categoryFilter || task.category === categoryFilter;
            const matchesStatus = !statusFilter || task.status === statusFilter;
            const matchesDate = !dateFilter || task.date === dateFilter;
            return matchesSearch && matchesCategory && matchesStatus && matchesDate;
        });

        this.renderTasks(filtered);
    }

    updateDashboard() {
        const totalTasks = this.tasks.length;
        const completedTasks = this.tasks.filter(t => t.status === 'completed').length;
        const pendingTasks = totalTasks - completedTasks;

        const totalEl = document.getElementById('totalTasks');
        const completedEl = document.getElementById('completedTasks');
        const pendingEl = document.getElementById('pendingTasks');

        if (totalEl) totalEl.textContent = totalTasks;
        if (completedEl) completedEl.textContent = completedTasks;
        if (pendingEl) pendingEl.textContent = pendingTasks;
    }

    exportToCSV() {
        const csv = [
            ['Name', 'Start Time', 'End Time', 'Date', 'Category', 'Priority', 'Status'],
            ...this.tasks.map(t => [t.name, t.startTime, t.endTime, t.date, t.category, t.priority, t.status])
        ].map(row => row.join(',')).join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'tasks.csv';
        a.click();
    }

    setupEventListeners() {
        const addTaskBtn = document.getElementById('addTaskBtn');
        if (addTaskBtn) {
            addTaskBtn.addEventListener('click', () => {
                const name = document.getElementById('taskName').value;
                const startTime = document.getElementById('startTime').value;
                const endTime = document.getElementById('endTime').value;
                const date = document.getElementById('taskDate').value;
                const category = document.getElementById('taskCategory').value;
                const priority = document.getElementById('taskPriority').value;

                if (name && startTime && endTime && date && category) {
                    if (this.editingTaskId) {
                        // Update existing task
                        this.editTask(this.editingTaskId, {
                            name,
                            startTime,
                            endTime,
                            date,
                            category,
                            priority
                        });
                        this.editingTaskId = null;
                        document.getElementById('addTaskBtn').textContent = 'Add Task';
                    } else {
                        // Add new task
                        this.addTask(name, startTime, endTime, date, category, priority);
                    }
                    // Clear form
                    document.getElementById('taskName').value = '';
                    document.getElementById('startTime').value = '';
                    document.getElementById('endTime').value = '';
                    document.getElementById('taskDate').value = '';
                }
            });
        }

        const addCategoryBtn = document.getElementById('addCategoryBtn');
        if (addCategoryBtn) {
            addCategoryBtn.addEventListener('click', () => {
                const name = prompt('Enter category name:');
                if (name) {
                    this.addCategory(name);
                }
            });
        }

        const searchInput = document.getElementById('searchInput');
        const filterCategory = document.getElementById('filterCategory');
        const filterStatus = document.getElementById('filterStatus');
        const filterDate = document.getElementById('filterDate');

        if (searchInput) searchInput.addEventListener('input', () => this.searchAndFilter());
        if (filterCategory) filterCategory.addEventListener('change', () => this.searchAndFilter());
        if (filterStatus) filterStatus.addEventListener('change', () => this.searchAndFilter());
        if (filterDate) filterDate.addEventListener('change', () => this.searchAndFilter());

        const exportBtn = document.getElementById('exportBtn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportToCSV());
        }

        // Dark mode
        const darkModeToggle = document.getElementById('darkModeToggle');
        if (darkModeToggle) {
            darkModeToggle.addEventListener('click', () => {
                document.body.classList.toggle('dark');
                localStorage.setItem('darkMode', document.body.classList.contains('dark'));
            });
        }

        // Load dark mode
        if (localStorage.getItem('darkMode') === 'true') {
            document.body.classList.add('dark');
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new TaskManager();
});