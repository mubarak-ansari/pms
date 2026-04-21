// Global variables
let currentView = 'dashboard';
let currentUser = null;
let projects = JSON.parse(localStorage.getItem('projects')) || [];
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let users = JSON.parse(localStorage.getItem('users')) || [
    {
        id: 1,
        name: 'Admin User',
        username: 'admin',
        email: 'admin@company.com',
        password: 'admin123',
        role: 'admin',
        avatar: 'images/user-avatar.svg',
        createdAt: new Date().toISOString()
    },
    {
        id: 2,
        name: 'John Manager',
        username: 'manager',
        email: 'manager@company.com',
        password: 'manager123',
        role: 'manager',
        avatar: 'images/user-avatar.svg',
        createdAt: new Date().toISOString()
    },
    {
        id: 3,
        name: 'Jane Employee',
        username: 'employee',
        email: 'employee@company.com',
        password: 'employee123',
        role: 'employee',
        avatar: 'images/user-avatar.svg',
        createdAt: new Date().toISOString()
    }
];

// DOM elements
const loginScreen = document.getElementById('login-screen');
const mainApp = document.getElementById('main-app');
const loginForm = document.getElementById('login-form');
const userMenu = document.querySelector('.user-menu');
const userDropdown = document.getElementById('user-dropdown');
const logoutLink = document.getElementById('logout-link');
const profileLink = document.getElementById('profile-link');
const sidebar = document.querySelector('.sidebar');
const menuToggle = document.getElementById('menu-toggle');
const navLinks = document.querySelectorAll('.sidebar-nav a');
const pageTitle = document.getElementById('page-title');
const content = document.getElementById('content');
const views = document.querySelectorAll('.view');

// Modal elements
const projectModal = document.getElementById('project-modal');
const taskModal = document.getElementById('task-modal');
const userModal = document.getElementById('user-modal');
const projectForm = document.getElementById('project-form');
const taskForm = document.getElementById('task-form');
const userForm = document.getElementById('user-form');

// Buttons
const addProjectBtn = document.getElementById('add-project-btn');
const createProjectBtn = document.getElementById('create-project-btn');
const createTaskBtn = document.getElementById('create-task-btn');
const addUserBtn = document.getElementById('add-user-btn');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    checkLoginStatus();
});

function initializeApp() {
    // Save initial users if not exists
    if (!localStorage.getItem('users')) {
        localStorage.setItem('users', JSON.stringify(users));
    }
}

function setupEventListeners() {
    // Login form
    loginForm.addEventListener('submit', handleLogin);

    // User menu
    userMenu.addEventListener('click', toggleUserDropdown);
    logoutLink.addEventListener('click', handleLogout);
    profileLink.addEventListener('click', handleProfile);

    // Close dropdown when clicking outside
    document.addEventListener('click', function(e) {
        if (!userMenu.contains(e.target)) {
            userMenu.classList.remove('active');
        }
    });

    // Navigation
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const view = this.getAttribute('data-view');
            if (hasPermission(view)) {
                showView(view);
            }
        });
    });

    // Mobile menu toggle
    menuToggle.addEventListener('click', toggleSidebar);

    // Modal triggers
    addProjectBtn.addEventListener('click', () => {
        editingProjectId = null;
        openModal(projectModal, 'Create New Project');
    });
    createProjectBtn.addEventListener('click', () => {
        editingProjectId = null;
        openModal(projectModal, 'Create New Project');
    });
    createTaskBtn.addEventListener('click', () => openModal(taskModal, 'Create New Task'));
    addUserBtn.addEventListener('click', () => openModal(userModal, 'Add New User'));

    // Modal close
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', closeModals);
    });

    // Form submissions
    projectForm.addEventListener('submit', handleProjectSubmit);
    taskForm.addEventListener('submit', handleTaskSubmit);
    userForm.addEventListener('submit', handleUserSubmit);

    // Calendar navigation
    document.getElementById('prev-month').addEventListener('click', () => changeMonth(-1));
    document.getElementById('next-month').addEventListener('click', () => changeMonth(1));

    // Close modals when clicking outside
    window.addEventListener('click', function(e) {
        if (e.target === projectModal) closeModals();
        if (e.target === taskModal) closeModals();
        if (e.target === userModal) closeModals();
    });
}

function checkLoginStatus() {
    const sessionUser = localStorage.getItem('currentUser');
    if (sessionUser) {
        currentUser = JSON.parse(sessionUser);
        showMainApp();
        renderDashboard();
        renderProjects();
        renderTasks();
        renderTeam();
        renderCalendar();
        if (currentUser.role === 'admin') {
            renderAdminPanel();
        }
    } else {
        showLoginScreen();
    }
}

function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    const user = users.find(u => u.username === username && u.password === password);
    
    if (user) {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        showMainApp();
        renderDashboard();
        renderProjects();
        renderTasks();
        renderTeam();
        renderCalendar();
        if (currentUser.role === 'admin') {
            renderAdminPanel();
        }
        document.getElementById('login-error').textContent = '';
    } else {
        document.getElementById('login-error').textContent = 'Invalid username or password';
    }
}

function handleLogout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    showLoginScreen();
    userMenu.classList.remove('active');
}

function toggleUserDropdown(e) {
    e.preventDefault();
    userMenu.classList.toggle('active');
}

function handleProfile(e) {
    e.preventDefault();
    // For now, just close the dropdown. In a real app, this would open a profile modal
    userMenu.classList.remove('active');
    alert('Profile settings feature coming soon!');
}

function showLoginScreen() {
    loginScreen.style.display = 'flex';
    mainApp.style.display = 'none';
    loginForm.reset();
}

function showMainApp() {
    loginScreen.style.display = 'none';
    mainApp.style.display = 'block';
    updateUserInterface();
    showView('dashboard');
}

function updateUserInterface() {
    // Update user info in sidebar and header
    document.getElementById('sidebar-name').textContent = currentUser.name;
    document.getElementById('sidebar-role').textContent = currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1);
    document.getElementById('sidebar-avatar').src = currentUser.avatar;
    
    document.getElementById('header-name').textContent = currentUser.name;
    document.getElementById('header-role').textContent = currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1);
    document.getElementById('header-avatar').src = currentUser.avatar;
    
    // Update dropdown info
    document.getElementById('dropdown-name').textContent = currentUser.name;
    document.getElementById('dropdown-role').textContent = currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1);
    document.getElementById('dropdown-email').textContent = currentUser.email;
    
    // Show/hide admin navigation
    const adminNav = document.getElementById('admin-nav');
    if (currentUser.role === 'admin') {
        adminNav.style.display = 'block';
    } else {
        adminNav.style.display = 'none';
    }
    
    // Apply role-based permissions
    applyPermissions();
}

function hasPermission(view) {
    if (!currentUser) return false;
    
    const permissions = {
        dashboard: ['admin', 'manager', 'employee'],
        projects: ['admin', 'manager', 'employee'],
        tasks: ['admin', 'manager', 'employee'],
        team: ['admin', 'manager', 'employee'],
        calendar: ['admin', 'manager', 'employee'],
        reports: ['admin', 'manager'],
        admin: ['admin']
    };
    
    return permissions[view] && permissions[view].includes(currentUser.role);
}

function applyPermissions() {
    // Hide buttons based on permissions
    if (currentUser.role === 'employee') {
        addProjectBtn.style.display = 'none';
        createProjectBtn.style.display = 'none';
        addUserBtn.style.display = 'none';
    } else {
        addProjectBtn.style.display = 'inline-block';
        createProjectBtn.style.display = 'inline-block';
        if (currentUser.role === 'admin') {
            addUserBtn.style.display = 'inline-block';
        }
    }
}

function showView(viewName) {
    if (!hasPermission(viewName)) {
        return;
    }
    
    // Update navigation
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-view') === viewName) {
            link.classList.add('active');
        }
    });

    // Update page title
    pageTitle.textContent = viewName.charAt(0).toUpperCase() + viewName.slice(1);

    // Show/hide views
    views.forEach(view => {
        view.classList.remove('active');
    });
    document.getElementById(viewName + '-view').classList.add('active');

    currentView = viewName;
}

function toggleSidebar() {
    sidebar.classList.toggle('show');
}

function openModal(modal, title) {
    if (!currentUser) return;
    
    // Check permissions for modal
    if (modal === userModal && currentUser.role !== 'admin') return;
    
    modal.style.display = 'block';
    if (title) {
        modal.querySelector('h2').textContent = title;
    }
    
    // Populate form data
    if (modal === taskModal) {
        populateTaskForm();
    }
}

function closeModals() {
    projectModal.style.display = 'none';
    taskModal.style.display = 'none';
    userModal.style.display = 'none';
    projectForm.reset();
    taskForm.reset();
    userForm.reset();
    editingProjectId = null;
}

let editingProjectId = null;

function handleProjectSubmit(e) {
    e.preventDefault();
    
    if (currentUser.role === 'employee') return;
    
    const projectData = {
        id: editingProjectId || Date.now(),
        name: document.getElementById('project-name').value,
        description: document.getElementById('project-description').value,
        deadline: document.getElementById('project-deadline').value,
        priority: document.getElementById('project-priority').value,
        progress: editingProjectId ? projects.find(p => p.id === editingProjectId).progress : 0,
        createdBy: editingProjectId ? projects.find(p => p.id === editingProjectId).createdBy : currentUser.id,
        createdAt: editingProjectId ? projects.find(p => p.id === editingProjectId).createdAt : new Date().toISOString()
    };

    if (editingProjectId) {
        // Update existing project
        const index = projects.findIndex(p => p.id === editingProjectId);
        if (index !== -1) {
            projects[index] = projectData;
        }
        editingProjectId = null;
    } else {
        // Create new project
        projects.push(projectData);
    }

    localStorage.setItem('projects', JSON.stringify(projects));

    renderProjects();
    renderDashboard();
    closeModals();
}

function handleTaskSubmit(e) {
    e.preventDefault();
    
    const taskData = {
        id: Date.now(),
        name: document.getElementById('task-name').value,
        description: document.getElementById('task-description').value,
        projectId: document.getElementById('task-project').value,
        priority: document.getElementById('task-priority').value,
        status: document.getElementById('task-status').value,
        assigneeId: document.getElementById('task-assignee').value,
        createdBy: currentUser.id,
        createdAt: new Date().toISOString()
    };

    tasks.push(taskData);
    localStorage.setItem('tasks', JSON.stringify(tasks));

    renderTasks();
    renderDashboard();
    closeModals();
}

function handleUserSubmit(e) {
    e.preventDefault();
    
    if (currentUser.role !== 'admin') return;
    
    const userData = {
        id: Date.now(),
        name: document.getElementById('user-name').value,
        username: document.getElementById('user-username').value,
        email: document.getElementById('user-email').value,
        role: document.getElementById('user-role').value,
        password: document.getElementById('user-password').value,
        avatar: 'images/user-avatar.svg',
        createdBy: currentUser.id,
        createdAt: new Date().toISOString()
    };

    users.push(userData);
    localStorage.setItem('users', JSON.stringify(users));

    renderAdminPanel();
    closeModals();
}

function populateTaskForm() {
    const projectSelect = document.getElementById('task-project');
    const assigneeSelect = document.getElementById('task-assignee');
    
    // Clear existing options
    projectSelect.innerHTML = '<option value="">Select Project</option>';
    assigneeSelect.innerHTML = '<option value="">Select Assignee</option>';
    
    // Add projects (filter based on user role)
    let availableProjects = projects;
    if (currentUser.role === 'employee') {
        availableProjects = projects.filter(p => p.createdBy === currentUser.id);
    }
    
    availableProjects.forEach(project => {
        const option = document.createElement('option');
        option.value = project.id;
        option.textContent = project.name;
        projectSelect.appendChild(option);
    });
    
    // Add team members
    users.forEach(user => {
        const option = document.createElement('option');
        option.value = user.id;
        option.textContent = user.name;
        assigneeSelect.appendChild(option);
    });
}

function renderDashboard() {
    if (!currentUser) return;
    
    // Filter data based on user role
    let userProjects = projects;
    let userTasks = tasks;
    
    if (currentUser.role === 'employee') {
        userProjects = projects.filter(p => p.createdBy === currentUser.id);
        userTasks = tasks.filter(t => t.assigneeId == currentUser.id || t.createdBy === currentUser.id);
    }
    
    // Update stats
    document.getElementById('total-projects').textContent = userProjects.length;
    document.getElementById('active-tasks').textContent = userTasks.filter(task => task.status !== 'done').length;
    document.getElementById('completed-tasks').textContent = userTasks.filter(task => task.status === 'done').length;
    document.getElementById('team-members').textContent = users.length;

    // Update recent activity
    const activityList = document.getElementById('activity-list');
    activityList.innerHTML = '';

    // Combine and sort recent activities
    const activities = [
        ...userProjects.map(p => ({ type: 'project', data: p, date: p.createdAt })),
        ...userTasks.map(t => ({ type: 'task', data: t, date: t.createdAt }))
    ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

    activities.forEach(activity => {
        const li = document.createElement('li');
        if (activity.type === 'project') {
            li.textContent = `Created project "${activity.data.name}"`;
        } else {
            li.textContent = `Created task "${activity.data.name}"`;
        }
        activityList.appendChild(li);
    });
}

function renderProjects() {
    if (!currentUser) return;
    
    const projectsGrid = document.getElementById('projects-grid');
    projectsGrid.innerHTML = '';
    
    let userProjects = projects;
    if (currentUser.role === 'employee') {
        userProjects = projects.filter(p => p.createdBy === currentUser.id);
    }

    userProjects.forEach(project => {
        const projectCard = document.createElement('div');
        projectCard.className = 'project-card';
        
        let actionButtons = '';
        if (currentUser.role === 'admin') {
            actionButtons = `
                <div class="project-actions">
                    <button class="btn-small btn-primary" onclick="editProject(${project.id})">Edit</button>
                    <button class="btn-small btn-secondary" onclick="deleteProject(${project.id})">Delete</button>
                </div>
            `;
        }
        
        projectCard.innerHTML = `
            <h3>${project.name}</h3>
            <p>${project.description || 'No description'}</p>
            <div class="project-progress">
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${project.progress}%"></div>
                </div>
            </div>
            <div class="project-meta">
                <span>Priority: ${project.priority}</span>
                <span>Deadline: ${project.deadline || 'No deadline'}</span>
            </div>
            ${actionButtons}
        `;
        
        projectsGrid.appendChild(projectCard);
    });
}

function renderTasks() {
    if (!currentUser) return;
    
    const todoList = document.getElementById('todo-list');
    const inprogressList = document.getElementById('inprogress-list');
    const doneList = document.getElementById('done-list');

    todoList.innerHTML = '';
    inprogressList.innerHTML = '';
    doneList.innerHTML = '';

    let userTasks = tasks;
    if (currentUser.role === 'employee') {
        userTasks = tasks.filter(t => t.assigneeId == currentUser.id || t.createdBy === currentUser.id);
    }

    userTasks.forEach(task => {
        const taskCard = document.createElement('div');
        taskCard.className = `task-card priority-${task.priority}`;
        
        const project = projects.find(p => p.id == task.projectId);
        const assignee = users.find(u => u.id == task.assigneeId);
        
        taskCard.innerHTML = `
            <h4>${task.name}</h4>
            <p>${task.description || 'No description'}</p>
            <div class="task-meta">
                <span>${project ? project.name : 'No project'}</span>
                <span>${assignee ? assignee.name : 'Unassigned'}</span>
            </div>
        `;
        
        if (task.status === 'todo') {
            todoList.appendChild(taskCard);
        } else if (task.status === 'inprogress') {
            inprogressList.appendChild(taskCard);
        } else if (task.status === 'done') {
            doneList.appendChild(taskCard);
        }
    });
}

function renderTeam() {
    if (!currentUser) return;
    
    const teamGrid = document.getElementById('team-grid');
    teamGrid.innerHTML = '';

    users.forEach(user => {
        const memberCard = document.createElement('div');
        memberCard.className = 'team-member';
        
        memberCard.innerHTML = `
            <img src="${user.avatar}" alt="${user.name}" class="avatar">
            <h4>${user.name}</h4>
            <p>${user.role.charAt(0).toUpperCase() + user.role.slice(1)}</p>
        `;
        
        teamGrid.appendChild(memberCard);
    });
}

function renderCalendar() {
    const calendarGrid = document.getElementById('calendar-grid');
    const monthYear = document.getElementById('calendar-month-year');
    
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    // For simplicity, we'll just show the current month
    monthYear.textContent = `${getMonthName(currentMonth)} ${currentYear}`;
    
    calendarGrid.innerHTML = '';
    
    // Days of week header
    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    daysOfWeek.forEach(day => {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        dayElement.textContent = day;
        calendarGrid.appendChild(dayElement);
    });
    
    // Get first day of month and total days
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();
    
    // Previous month days
    const prevMonthDays = new Date(currentYear, currentMonth, 0).getDate();
    for (let i = firstDay - 1; i >= 0; i--) {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day other-month';
        dayElement.textContent = prevMonthDays - i;
        calendarGrid.appendChild(dayElement);
    }
    
    // Current month days
    for (let day = 1; day <= totalDays; day++) {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        dayElement.textContent = day;
        
        if (day === now.getDate() && currentMonth === now.getMonth() && currentYear === now.getFullYear()) {
            dayElement.classList.add('today');
        }
        
        calendarGrid.appendChild(dayElement);
    }
    
    // Next month days
    const remainingCells = 42 - (firstDay + totalDays); // 6 rows * 7 days
    for (let day = 1; day <= remainingCells; day++) {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day other-month';
        dayElement.textContent = day;
        calendarGrid.appendChild(dayElement);
    }
}

function renderAdminPanel() {
    if (!currentUser || currentUser.role !== 'admin') return;
    
    const usersList = document.getElementById('users-list');
    usersList.innerHTML = '';

    users.forEach(user => {
        const userItem = document.createElement('div');
        userItem.className = 'user-item';
        
        userItem.innerHTML = `
            <div class="user-item-info">
                <h4>${user.name}</h4>
                <p>${user.email} • ${user.role.charAt(0).toUpperCase() + user.role.slice(1)}</p>
            </div>
            <div class="user-item-actions">
                <button class="btn-primary btn-small" onclick="editUser(${user.id})">Edit</button>
                <button class="btn-secondary btn-small" onclick="deleteUser(${user.id})">Delete</button>
            </div>
        `;
        
        usersList.appendChild(userItem);
    });
}

function editProject(projectId) {
    if (currentUser.role !== 'admin') return;
    
    const project = projects.find(p => p.id === projectId);
    if (!project) return;
    
    // Populate form with existing data
    document.getElementById('project-name').value = project.name;
    document.getElementById('project-description').value = project.description;
    document.getElementById('project-deadline').value = project.deadline;
    document.getElementById('project-priority').value = project.priority;
    
    editingProjectId = projectId;
    openModal(projectModal, 'Edit Project');
}

function deleteProject(projectId) {
    if (currentUser.role !== 'admin') return;
    
    const project = projects.find(p => p.id === projectId);
    if (!project) return;
    
    if (confirm(`Are you sure you want to delete the project "${project.name}"? This will also delete all associated tasks.`)) {
        // Remove project
        projects = projects.filter(p => p.id !== projectId);
        
        // Remove associated tasks
        tasks = tasks.filter(t => t.projectId != projectId);
        
        // Save to localStorage
        localStorage.setItem('projects', JSON.stringify(projects));
        localStorage.setItem('tasks', JSON.stringify(tasks));
        
        // Re-render
        renderProjects();
        renderTasks();
        renderDashboard();
    }
}

function deleteUser(userId) {
    if (userId === currentUser.id) {
        alert('Cannot delete your own account');
        return;
    }
    
    if (confirm('Are you sure you want to delete this user?')) {
        users = users.filter(u => u.id !== userId);
        localStorage.setItem('users', JSON.stringify(users));
        renderAdminPanel();
        renderTeam();
    }
}

function changeMonth(direction) {
    // This is a simplified version. In a real app, you'd track the current month/year
    renderCalendar();
}

function getMonthName(monthIndex) {
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return months[monthIndex];
}

// Utility functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString();
}