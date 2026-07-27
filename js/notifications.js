/**
 * RAPI-Sekolah Dynamic Notification System
 */
class RapiNotificationSystem {
    constructor() {
        this.initListeners();
    }

    initListeners() {
        // Listen for realtime auth changes or events overridden
        window.addEventListener('auth:changed', () => this.checkPendingNotifications());
        window.addEventListener('events:overridden', (e) => {
            const notif = e.detail;
            const currentUser = window.auth.getCurrentUser();
            if (currentUser && Number(notif.user_id) === Number(currentUser.id)) {
                this.showOverrideToast(notif);
            }
        });
    }

    checkPendingNotifications() {
        const currentUser = window.auth.getCurrentUser();
        if (!currentUser || window.auth.isGuest()) return;

        const notifications = window.db.getNotifications();
        const unreadForUser = notifications.filter(n => Number(n.user_id) === Number(currentUser.id) && !n.is_read);

        if (unreadForUser.length > 0) {
            unreadForUser.forEach(notif => {
                this.showOverrideToast(notif);
            });
        }
    }

    showOverrideToast(notif) {
        const container = document.getElementById('toast-container') || this.createContainer();

        const toast = document.createElement('div');
        toast.className = 'toast toast-warning animate-slide-in';
        toast.innerHTML = `
            <div class="toast-header">
                <strong>🚨 Pemberitahuan Pemindahan Ruangan oleh Waka</strong>
                <button class="toast-close">&times;</button>
            </div>
            <div class="toast-body">
                <p>Agenda Anda: <strong>"${notif.event_name}"</strong> (${notif.date}, ${notif.time})</p>
                <p>Dipindahkan dari <strong>${notif.old_room_name}</strong> &rarr; <strong class="text-success">${notif.new_room_name}</strong></p>
                <div class="toast-reason">
                    💬 <strong>Alasan Pemindahan Waka:</strong> "${notif.move_reason}"
                </div>
            </div>
        `;

        toast.querySelector('.toast-close').addEventListener('click', () => {
            window.db.markNotificationRead(notif.id);
            toast.classList.add('animate-slide-out');
            setTimeout(() => toast.remove(), 300);
        });

        container.appendChild(toast);
    }

    createContainer() {
        const container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'toast-container';
        document.body.appendChild(container);
        return container;
    }
}

window.notifications = new RapiNotificationSystem();
