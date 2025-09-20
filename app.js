// Task Manager Application - Completely Fixed Version
class TaskManager {
    constructor() {
        console.log('TaskManager: Starting initialization...');
        
        // Initialize properties
        this.tasks = [];
        this.currentFilter = 'all';
        this.currentTheme = this.getStoredTheme();
        this.searchQuery = '';
        this.isEditing = false;
        this.nextId = Date.now();
        
        // Wait for DOM to be fully ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.init());
        } else {
            this.init();
        }
    }

    init() {
        try {
            console.log('TaskManager: Initializing...');
            
            // Load tasks first
            this.loadTasks();
            
            // Setup theme
            this.setupTheme();
            
            // Setup event listeners with proper binding
            this.setupEventListeners();
            
            // Load default tasks if empty
            if (this.tasks.length === 0) {
                this.loadDefaultTasks();
            }
            
            // Initial render
            this.render();
            
            console.log('TaskManager: Initialization complete with', this.tasks.length, 'tasks');
        } catch (error) {
            console.error('TaskManager: Initialization failed:', error);
        }
    }

    loadDefaultTasks() {
        try {
            this.tasks = [
                {
                    id: this.nextId++,
                    text: "Welcome to your Task Manager!",
                    completed: false,
                    priority: "medium",
                    createdAt: new Date().toISOString()
                },
                {
                    id: this.nextId++,
                    text: "Click here to edit this task",
                    completed: false,
                    priority: "low",
                    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
                },
                {
                    id: this.nextId++,
                    text: "Mark this task as complete",
                    completed: false,
                    priority: "high",
                    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
                }
            ];
            
            this.saveTasks();
            console.log('TaskManager: Default tasks loaded');
        } catch (error) {
            console.error('TaskManager: Failed to load default tasks:', error);
        }
    }

    setupEventListeners() {
        try {
            console.log('TaskManager: Setting up event listeners...');
            
            // Task input and add button - ensure proper references
            const taskInput = document.getElementById('taskInput');
            const addTaskBtn = document.getElementById('addTaskBtn');

            if (taskInput && addTaskBtn) {
                // Remove any existing listeners first
                addTaskBtn.removeEventListener('click', this.handleAddTask);
                taskInput.removeEventListener('keypress', this.handleTaskInputKeyPress);
                
                // Add new listeners with proper binding
                addTaskBtn.addEventListener('click', () => this.handleAddTask());
                taskInput.addEventListener('keypress', (e) => this.handleTaskInputKeyPress(e));
                
                console.log('TaskManager: Task input listeners attached');
            }

            // Search functionality
            const searchInput = document.getElementById('searchInput');
            const searchClear = document.getElementById('searchClear');
            
            if (searchInput) {
                searchInput.removeEventListener('input', this.handleSearchInput);
                searchInput.addEventListener('input', (e) => this.handleSearchInput(e));
            }
            
            if (searchClear) {
                searchClear.removeEventListener('click', this.handleSearchClear);
                searchClear.addEventListener('click', () => this.handleSearchClear());
            }

            // Filter buttons
            const filterBtns = document.querySelectorAll('.filter-btn');
            filterBtns.forEach(btn => {
                btn.removeEventListener('click', this.handleFilterClick);
                btn.addEventListener('click', (e) => this.handleFilterClick(e));
            });

            // Clear completed button
            const clearCompletedBtn = document.getElementById('clearCompleted');
            if (clearCompletedBtn) {
                clearCompletedBtn.removeEventListener('click', this.handleClearCompleted);
                clearCompletedBtn.addEventListener('click', () => this.handleClearCompleted());
            }

            // Theme toggle
            const themeToggle = document.getElementById('themeToggle');
            if (themeToggle) {
                themeToggle.removeEventListener('click', this.handleThemeToggle);
                themeToggle.addEventListener('click', () => this.handleThemeToggle());
            }

            // Task list event delegation
            const taskList = document.getElementById('taskList');
            if (taskList) {
                taskList.removeEventListener('click', this.handleTaskListClick);
                taskList.removeEventListener('keydown', this.handleTaskListKeydown);
                taskList.addEventListener('click', (e) => this.handleTaskListClick(e));
                taskList.addEventListener('keydown', (e) => this.handleTaskListKeydown(e));
            }
            
            console.log('TaskManager: Event listeners setup complete');
        } catch (error) {
            console.error('TaskManager: Failed to setup event listeners:', error);
        }
    }

    handleTaskInputKeyPress(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            e.stopPropagation();
            this.handleAddTask();
        }
    }

    handleAddTask() {
        try {
            console.log('TaskManager: Adding task...');
            
            const taskInput = document.getElementById('taskInput');
            const prioritySelect = document.getElementById('prioritySelect');
            
            if (!taskInput || !prioritySelect) {
                console.error('TaskManager: Input elements not found');
                return;
            }

            const text = taskInput.value.trim();
            console.log('TaskManager: Input text:', text);
            
            if (!text) {
                this.showNotification('Please enter a task', 'error');
                taskInput.focus();
                return;
            }

            const task = {
                id: this.nextId++,
                text: text,
                completed: false,
                priority: prioritySelect.value || 'medium',
                createdAt: new Date().toISOString()
            };

            console.log('TaskManager: Adding task:', task);

            this.tasks.unshift(task);
            this.saveTasks();
            
            // Clear inputs
            taskInput.value = '';
            prioritySelect.value = 'medium';
            
            // Re-render and show notification
            this.render();
            this.showNotification('Task added successfully', 'success');
            
            // Focus back to input
            setTimeout(() => taskInput.focus(), 100);
            
            console.log('TaskManager: Task added successfully. Total tasks:', this.tasks.length);
        } catch (error) {
            console.error('TaskManager: Failed to add task:', error);
            this.showNotification('Failed to add task', 'error');
        }
    }

    handleSearchInput(e) {
        try {
            this.searchQuery = e.target.value.toLowerCase().trim();
            this.updateSearchClearButton();
            this.render();
            console.log('TaskManager: Search query:', this.searchQuery);
        } catch (error) {
            console.error('TaskManager: Search failed:', error);
        }
    }

    handleSearchClear() {
        try {
            const searchInput = document.getElementById('searchInput');
            if (searchInput) {
                searchInput.value = '';
                this.searchQuery = '';
                this.updateSearchClearButton();
                this.render();
                searchInput.focus();
                console.log('TaskManager: Search cleared');
            }
        } catch (error) {
            console.error('TaskManager: Failed to clear search:', error);
        }
    }

    handleFilterClick(e) {
        try {
            const filter = e.target.dataset.filter;
            console.log('TaskManager: Filter clicked:', filter);
            
            this.currentFilter = filter;
            
            // Update active filter button
            document.querySelectorAll('.filter-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            e.target.classList.add('active');
            
            this.render();
        } catch (error) {
            console.error('TaskManager: Failed to change filter:', error);
        }
    }

    handleClearCompleted() {
        try {
            const completedTasks = this.tasks.filter(t => t.completed);
            
            if (completedTasks.length === 0) {
                this.showNotification('No completed tasks to clear', 'info');
                return;
            }

            if (confirm(`Delete ${completedTasks.length} completed task(s)?`)) {
                this.tasks = this.tasks.filter(t => !t.completed);
                this.saveTasks();
                this.render();
                this.showNotification(`${completedTasks.length} task(s) cleared`, 'success');
            }
        } catch (error) {
            console.error('TaskManager: Failed to clear completed tasks:', error);
        }
    }

    handleThemeToggle() {
        try {
            this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
            this.setupTheme();
            this.storeTheme(this.currentTheme);
            this.showNotification(`Switched to ${this.currentTheme} mode`, 'info');
        } catch (error) {
            console.error('TaskManager: Error toggling theme:', error);
        }
    }

    handleTaskListClick(e) {
        try {
            // Prevent search field interference
            e.stopPropagation();
            
            const taskItem = e.target.closest('.task-item');
            if (!taskItem) return;

            const taskId = parseInt(taskItem.dataset.taskId);
            if (!taskId) return;

            console.log('TaskManager: Task clicked:', taskId, 'target:', e.target.className);

            if (e.target.closest('.task-toggle')) {
                console.log('TaskManager: Toggle clicked');
                this.toggleTask(taskId);
            } else if (e.target.closest('.delete-btn')) {
                console.log('TaskManager: Delete clicked');
                this.deleteTask(taskId);
            } else if (e.target.closest('.edit-btn') || e.target.closest('.task-text')) {
                console.log('TaskManager: Edit clicked');
                this.startEditTask(taskId);
            }
        } catch (error) {
            console.error('TaskManager: Error handling task list click:', error);
        }
    }

    handleTaskListKeydown(e) {
        try {
            if (e.target.classList.contains('task-edit-input')) {
                const taskItem = e.target.closest('.task-item');
                if (!taskItem) return;

                const taskId = parseInt(taskItem.dataset.taskId);
                if (!taskId) return;

                if (e.key === 'Enter') {
                    e.preventDefault();
                    e.stopPropagation();
                    this.finishEditTask(taskId, e.target.value);
                } else if (e.key === 'Escape') {
                    e.preventDefault();
                    e.stopPropagation();
                    this.cancelEditTask(taskId);
                }
            }
        } catch (error) {
            console.error('TaskManager: Error handling keydown:', error);
        }
    }

    updateSearchClearButton() {
        try {
            const searchInput = document.getElementById('searchInput');
            const searchClear = document.getElementById('searchClear');
            
            if (searchInput && searchClear) {
                if (searchInput.value.trim()) {
                    searchClear.classList.add('visible');
                } else {
                    searchClear.classList.remove('visible');
                }
            }
        } catch (error) {
            console.error('TaskManager: Error updating search clear button:', error);
        }
    }

    toggleTask(taskId) {
        try {
            const task = this.tasks.find(t => t.id === taskId);
            if (!task) return;

            task.completed = !task.completed;
            this.saveTasks();
            this.render();
            
            const message = task.completed ? 'Task completed!' : 'Task marked as active';
            this.showNotification(message, 'success');
            
            console.log('TaskManager: Task toggled:', taskId, task.completed);
        } catch (error) {
            console.error('TaskManager: Failed to toggle task:', error);
        }
    }

    deleteTask(taskId) {
        try {
            const task = this.tasks.find(t => t.id === taskId);
            if (!task) return;

            if (confirm('Delete this task?')) {
                this.tasks = this.tasks.filter(t => t.id !== taskId);
                this.saveTasks();
                this.render();
                this.showNotification('Task deleted', 'success');
                console.log('TaskManager: Task deleted:', taskId);
            }
        } catch (error) {
            console.error('TaskManager: Failed to delete task:', error);
        }
    }

    startEditTask(taskId) {
        try {
            if (this.isEditing) return;

            const taskItem = document.querySelector(`[data-task-id="${taskId}"]`);
            if (!taskItem) return;

            const taskText = taskItem.querySelector('.task-text');
            const taskEditInput = taskItem.querySelector('.task-edit-input');

            if (!taskText || !taskEditInput) return;

            this.isEditing = true;
            
            // Store original text
            const originalText = taskText.textContent.trim();
            
            // Show edit input and hide text
            taskText.classList.add('hidden');
            taskEditInput.classList.remove('hidden');
            taskEditInput.value = originalText;
            taskEditInput.focus();
            taskEditInput.select();

            // Add blur event to save on focus loss
            const handleBlur = (e) => {
                // Small delay to allow click events to process
                setTimeout(() => {
                    if (this.isEditing && !taskEditInput.classList.contains('hidden')) {
                        this.finishEditTask(taskId, taskEditInput.value);
                    }
                }, 150);
            };

            taskEditInput.addEventListener('blur', handleBlur, { once: true });

            console.log('TaskManager: Started editing task:', taskId);
        } catch (error) {
            console.error('TaskManager: Failed to start editing:', error);
            this.isEditing = false;
        }
    }

    finishEditTask(taskId, newText) {
        try {
            console.log('TaskManager: Finishing edit for task:', taskId, 'with text:', newText);
            
            const task = this.tasks.find(t => t.id === taskId);
            if (!task) {
                console.error('TaskManager: Task not found:', taskId);
                return;
            }

            const taskItem = document.querySelector(`[data-task-id="${taskId}"]`);
            if (!taskItem) return;

            const taskText = taskItem.querySelector('.task-text');
            const taskEditInput = taskItem.querySelector('.task-edit-input');

            if (!taskText || !taskEditInput) return;

            // Always exit edit mode first
            this.isEditing = false;
            taskText.classList.remove('hidden');
            taskEditInput.classList.add('hidden');

            // Update task if text changed
            const trimmedText = newText.trim();
            if (trimmedText && trimmedText !== task.text) {
                task.text = trimmedText;
                this.saveTasks();
                
                // Update the displayed text immediately
                taskText.textContent = trimmedText;
                
                this.showNotification('Task updated', 'success');
                console.log('TaskManager: Task updated:', taskId, 'new text:', trimmedText);
            }

            // Clear any search interference
            const searchInput = document.getElementById('searchInput');
            if (searchInput && searchInput.value !== this.searchQuery) {
                searchInput.value = this.searchQuery;
            }
        } catch (error) {
            console.error('TaskManager: Failed to finish editing:', error);
            this.isEditing = false;
        }
    }

    cancelEditTask(taskId) {
        try {
            const taskItem = document.querySelector(`[data-task-id="${taskId}"]`);
            if (!taskItem) return;

            const taskText = taskItem.querySelector('.task-text');
            const taskEditInput = taskItem.querySelector('.task-edit-input');

            if (!taskText || !taskEditInput) return;

            this.isEditing = false;
            taskText.classList.remove('hidden');
            taskEditInput.classList.add('hidden');

            console.log('TaskManager: Cancelled editing task:', taskId);
        } catch (error) {
            console.error('TaskManager: Failed to cancel editing:', error);
            this.isEditing = false;
        }
    }

    getFilteredTasks() {
        try {
            let filtered = [...this.tasks];

            // Apply search filter
            if (this.searchQuery) {
                filtered = filtered.filter(task => 
                    task.text.toLowerCase().includes(this.searchQuery)
                );
            }

            // Apply status filter
            switch (this.currentFilter) {
                case 'active':
                    filtered = filtered.filter(task => !task.completed);
                    break;
                case 'completed':
                    filtered = filtered.filter(task => task.completed);
                    break;
                default:
                    // 'all' - no additional filtering
                    break;
            }

            return filtered;
        } catch (error) {
            console.error('TaskManager: Error filtering tasks:', error);
            return [];
        }
    }

    render() {
        try {
            const taskList = document.getElementById('taskList');
            const taskCount = document.getElementById('taskCount');
            const emptyState = document.getElementById('emptyState');
            const clearCompletedBtn = document.getElementById('clearCompleted');
            
            if (!taskList || !taskCount || !emptyState) return;

            const filteredTasks = this.getFilteredTasks();
            
            // Update task count
            this.updateTaskCount(filteredTasks);
            
            // Handle empty state
            if (filteredTasks.length === 0) {
                this.showEmptyState();
                taskList.innerHTML = '';
            } else {
                this.hideEmptyState();
                this.renderTasks(filteredTasks);
            }
            
            // Update clear completed button
            if (clearCompletedBtn) {
                const completedCount = this.tasks.filter(t => t.completed).length;
                clearCompletedBtn.disabled = completedCount === 0;
                clearCompletedBtn.textContent = `Clear Completed (${completedCount})`;
            }
            
            // Update search clear button
            this.updateSearchClearButton();
        } catch (error) {
            console.error('TaskManager: Error during render:', error);
        }
    }

    updateTaskCount(filteredTasks) {
        try {
            const taskCount = document.getElementById('taskCount');
            if (!taskCount) return;

            let displayCount, displayLabel;
            
            if (this.currentFilter === 'all' && !this.searchQuery) {
                displayCount = this.tasks.filter(t => !t.completed).length;
                displayLabel = `${displayCount} active ${displayCount === 1 ? 'task' : 'tasks'}`;
            } else if (this.currentFilter === 'active') {
                displayCount = filteredTasks.length;
                displayLabel = `${displayCount} active ${displayCount === 1 ? 'task' : 'tasks'}`;
            } else if (this.currentFilter === 'completed') {
                displayCount = filteredTasks.length;
                displayLabel = `${displayCount} completed ${displayCount === 1 ? 'task' : 'tasks'}`;
            } else {
                displayCount = filteredTasks.length;
                displayLabel = `${displayCount} ${displayCount === 1 ? 'task' : 'tasks'} found`;
            }
            
            taskCount.textContent = displayLabel;
        } catch (error) {
            console.error('TaskManager: Error updating task count:', error);
        }
    }

    showEmptyState() {
        try {
            const taskList = document.getElementById('taskList');
            const emptyState = document.getElementById('emptyState');
            
            if (taskList && emptyState) {
                taskList.classList.add('hidden');
                emptyState.classList.remove('hidden');
                
                const h3 = emptyState.querySelector('h3');
                const p = emptyState.querySelector('p');
                
                if (this.tasks.length === 0) {
                    if (h3) h3.textContent = 'No tasks yet';
                    if (p) p.textContent = 'Add your first task above to get started!';
                } else if (this.searchQuery) {
                    if (h3) h3.textContent = 'No tasks found';
                    if (p) p.textContent = `No tasks match "${this.searchQuery}".`;
                } else {
                    if (h3) h3.textContent = 'No tasks found';
                    if (p) p.textContent = 'Try adjusting your filter settings.';
                }
            }
        } catch (error) {
            console.error('TaskManager: Error showing empty state:', error);
        }
    }

    hideEmptyState() {
        try {
            const taskList = document.getElementById('taskList');
            const emptyState = document.getElementById('emptyState');
            
            if (taskList && emptyState) {
                taskList.classList.remove('hidden');
                emptyState.classList.add('hidden');
            }
        } catch (error) {
            console.error('TaskManager: Error hiding empty state:', error);
        }
    }

    renderTasks(tasks) {
        try {
            const taskList = document.getElementById('taskList');
            if (!taskList) return;

            taskList.innerHTML = '';
            
            tasks.forEach(task => {
                const taskElement = this.createTaskElement(task);
                if (taskElement) {
                    taskList.appendChild(taskElement);
                }
            });
        } catch (error) {
            console.error('TaskManager: Error rendering tasks:', error);
        }
    }

    createTaskElement(task) {
        try {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;
            li.dataset.taskId = task.id;

            li.innerHTML = `
                <div class="task-content">
                    <button class="task-toggle" aria-label="Toggle completion">
                        <span class="toggle-icon">✓</span>
                    </button>
                    
                    <div class="task-info">
                        <div class="task-text-container">
                            <span class="task-text">${this.escapeHtml(task.text)}</span>
                            <input class="task-edit-input form-control hidden" type="text" maxlength="200" autocomplete="off">
                        </div>
                        <div class="task-meta">
                            <span class="priority-badge ${task.priority}">${task.priority.toUpperCase()}</span>
                            <span class="task-date">${this.formatDate(task.createdAt)}</span>
                        </div>
                    </div>
                    
                    <div class="task-actions">
                        <button class="btn-action edit-btn" title="Edit task">✏️</button>
                        <button class="btn-action delete-btn" title="Delete task">🗑️</button>
                    </div>
                </div>
            `;

            return li;
        } catch (error) {
            console.error('TaskManager: Error creating task element:', error);
            return null;
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    formatDate(dateString) {
        try {
            const date = new Date(dateString);
            const today = new Date();
            const yesterday = new Date(today);
            yesterday.setDate(yesterday.getDate() - 1);
            
            if (date.toDateString() === today.toDateString()) {
                return 'Today';
            } else if (date.toDateString() === yesterday.toDateString()) {
                return 'Yesterday';
            } else {
                return date.toLocaleDateString();
            }
        } catch (error) {
            return 'Recent';
        }
    }

    // Theme functionality
    setupTheme() {
        try {
            document.documentElement.setAttribute('data-color-scheme', this.currentTheme);
            
            const themeIcon = document.querySelector('.theme-icon');
            if (themeIcon) {
                themeIcon.textContent = this.currentTheme === 'light' ? '🌙' : '☀️';
            }
        } catch (error) {
            console.error('TaskManager: Error setting up theme:', error);
        }
    }

    getStoredTheme() {
        try {
            return localStorage.getItem('taskManagerTheme') || 'light';
        } catch (error) {
            return 'light';
        }
    }

    storeTheme(theme) {
        try {
            localStorage.setItem('taskManagerTheme', theme);
        } catch (error) {
            console.error('TaskManager: Error storing theme:', error);
        }
    }

    // Data persistence
    saveTasks() {
        try {
            localStorage.setItem('taskManagerTasks', JSON.stringify(this.tasks));
            console.log('TaskManager: Tasks saved, count:', this.tasks.length);
        } catch (error) {
            console.error('TaskManager: Error saving tasks:', error);
        }
    }

    loadTasks() {
        try {
            const saved = localStorage.getItem('taskManagerTasks');
            if (saved) {
                const parsed = JSON.parse(saved);
                
                this.tasks = parsed.map(task => ({
                    id: task.id || Date.now(),
                    text: task.text || '',
                    completed: Boolean(task.completed),
                    priority: task.priority || 'medium',
                    createdAt: task.createdAt || new Date().toISOString()
                }));
                
                if (this.tasks.length > 0) {
                    this.nextId = Math.max(...this.tasks.map(t => t.id)) + 1;
                }
                
                console.log('TaskManager: Loaded', this.tasks.length, 'tasks');
            } else {
                this.tasks = [];
            }
        } catch (error) {
            console.error('TaskManager: Error loading tasks:', error);
            this.tasks = [];
        }
    }

    // Notification system
    showNotification(message, type = 'info') {
        try {
            let container = document.getElementById('notificationContainer');
            if (!container) {
                container = document.createElement('div');
                container.id = 'notificationContainer';
                container.className = 'notification-container';
                document.body.appendChild(container);
            }

            const notification = document.createElement('div');
            notification.className = `notification ${type}`;
            notification.textContent = message;

            container.appendChild(notification);

            setTimeout(() => notification.classList.add('show'), 10);

            setTimeout(() => {
                notification.classList.remove('show');
                setTimeout(() => {
                    if (notification.parentNode) {
                        notification.remove();
                    }
                }, 300);
            }, 3000);

            console.log(`TaskManager: ${type}: ${message}`);
        } catch (error) {
            console.error('TaskManager: Error showing notification:', error);
        }
    }
}

// Initialize the application
console.log('TaskManager script loaded, initializing...');
window.taskManager = new TaskManager();