/**
 * RAPI-Sekolah Auth & RBAC Manager
 */
class RapiAuth {
    constructor() {
        this.SESSION_KEY = 'RAPI_SEKOLAH_SESSION';
        this.currentUser = null;
        this.init();
    }

    init() {
        const savedSession = localStorage.getItem(this.SESSION_KEY);
        if (savedSession) {
            try {
                this.currentUser = JSON.parse(savedSession);
            } catch (e) {
                this.setGuestSession();
            }
        } else {
            this.setGuestSession();
        }
    }

    setGuestSession() {
        const guestUser = window.db.getUsers().find(u => u.role_id === 4) || {
            id: 6,
            username: 'tamu_siswa',
            fullname: 'Pengunjung / Tamu Publik',
            role_id: 4,
            phone_number: '6281000000000'
        };
        this.currentUser = guestUser;
        localStorage.setItem(this.SESSION_KEY, JSON.stringify(guestUser));
    }

    login(username, password) {
        const users = window.db.getUsers();
        const found = users.find(u => u.username === username && u.password === password);
        if (found) {
            this.currentUser = found;
            localStorage.setItem(this.SESSION_KEY, JSON.stringify(found));
            window.dispatchEvent(new CustomEvent('auth:changed', { detail: found }));
            return { success: true, user: found };
        }
        return { success: false, message: 'Username atau password salah.' };
    }

    quickLogin(userId) {
        const user = window.db.getUserById(userId);
        if (user) {
            this.currentUser = user;
            localStorage.setItem(this.SESSION_KEY, JSON.stringify(user));
            window.dispatchEvent(new CustomEvent('auth:changed', { detail: user }));
            return { success: true, user };
        }
        return { success: false, message: 'User tidak ditemukan.' };
    }

    logout() {
        this.setGuestSession();
        window.dispatchEvent(new CustomEvent('auth:changed', { detail: this.currentUser }));
    }

    getCurrentUser() {
        return this.currentUser;
    }

    getRoleName() {
        if (!this.currentUser) return 'Tamu';
        const roles = window.db.getRoles();
        const role = roles.find(r => r.id === this.currentUser.role_id);
        return role ? role.role_name : 'Tamu';
    }

    isAdmin() { return this.currentUser && this.currentUser.role_id === 1; }
    isPIC() { return this.currentUser && this.currentUser.role_id === 2; }
    isGuru() { return this.currentUser && (this.currentUser.role_id === 3 || this.currentUser.role_id === 1); }
    isGuest() { return !this.currentUser || this.currentUser.role_id === 4; }
}

window.auth = new RapiAuth();
