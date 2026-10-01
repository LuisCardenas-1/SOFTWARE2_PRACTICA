const SPAMS = {
    currentUser: null,
    selectedRole: 'ESTUDIANTE',

    init() {
        this.setupEventListeners();
        this.checkSession();
    },

    setupEventListeners() {
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        const roleButtons = document.querySelectorAll('.role-btn');
        roleButtons.forEach(btn => {
            btn.addEventListener('click', () => this.selectRole(btn));
        });
    },

    async handleLogin(e) {
        e.preventDefault();

        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        if (!email || !password) {
            alert('Por favor complete todos los campos');
            return;
        }

        this.showLoading();

        try {
            await this.simulateLogin(email, password);
        } catch (error) {
            alert('Error al iniciar sesión: ' + error.message);
        } finally {
            this.hideLoading();
        }
    },

    async simulateLogin(email, password) {
        await new Promise(resolve => setTimeout(resolve, 800));

        const roleRoutes = {
            'ESTUDIANTE': '/views/dashboard-estudiante.html',
            'DOCENTE': '/views/panel-docente.html',
            'ADMINISTRADOR': '/views/dashboard-admin.html'
        };

        const route = roleRoutes[this.selectedRole] || '/views/dashboard-estudiante.html';

        this.currentUser = {
            email: email,
            role: this.selectedRole,
            name: this.getDefaultName(this.selectedRole)
        };

        localStorage.setItem('spams_user', JSON.stringify(this.currentUser));

        window.location.href = route;
    },

    getDefaultName(role) {
        const names = {
            'ESTUDIANTE': 'Camilo A.',
            'DOCENTE': 'Dr. Pérez',
            'ADMINISTRADOR': 'Admin'
        };
        return names[role] || 'Usuario';
    },

    selectRole(btn) {
        document.querySelectorAll('.role-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.selectedRole = btn.dataset.role;
    },

    checkSession() {
        const user = localStorage.getItem('spams_user');
        if (user) {
            this.currentUser = JSON.parse(user);
        }
    },

    logout() {
        localStorage.removeItem('spams_user');
        window.location.href = 'login.html';
    },

    showLoading() {
        const btn = document.querySelector('.btn-primary');
        if (btn) {
            btn.textContent = 'Cargando...';
            btn.disabled = true;
        }
    },

    hideLoading() {
        const btn = document.querySelector('.btn-primary');
        if (btn) {
            btn.textContent = 'INGRESAR';
            btn.disabled = false;
        }
    },

    async apiCall(endpoint, method = 'GET', data = null) {
        const url = `http://localhost:3000/api${endpoint}`;
        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        if (data) {
            options.body = JSON.stringify(data);
        }

        const token = localStorage.getItem('spams_token');
        if (token) {
            options.headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(url, options);
        return response.json();
    }
};

document.addEventListener('DOMContentLoaded', () => SPAMS.init());
