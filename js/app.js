/**
 * RAPI-Sekolah Main Application Launcher & UI Router
 */
class RapiApp {
    constructor() {
        this.capturedPhotoUrl = null;
        this.init();
    }

    init() {
        document.addEventListener('DOMContentLoaded', () => {
            this.setupUI();
            this.bindEvents();
            this.updateUserHeader();
            this.renderCurrentView('calendar');
        });

        window.addEventListener('auth:changed', () => {
            this.updateUserHeader();
            this.renderCurrentView(this.currentTab || 'calendar');
        });
    }

    setupUI() {
        // Initial setup
        this.currentTab = 'calendar';
    }

    updateUserHeader() {
        const user = window.auth.getCurrentUser();
        const roleName = window.auth.getRoleName();

        const userInfoEl = document.getElementById('user-info-bar');
        if (userInfoEl) {
            userInfoEl.innerHTML = `
                <div class="user-profile-badge">
                    <div class="user-avatar">${user.fullname.charAt(0)}</div>
                    <div class="user-meta">
                        <span class="user-name">${user.fullname}</span>
                        <span class="user-role badge ${this.getRoleBadgeClass(user.role_id)}">${roleName}</span>
                    </div>
                </div>
            `;
        }

        // Hide/Show navigation links based on RBAC matrix
        const navBooking = document.getElementById('nav-booking');
        const navComplaints = document.getElementById('nav-complaints');
        const navRooms = document.getElementById('nav-rooms');

        if (navBooking) {
            // Waka (1) & Guru/OSIS (3) can submit bookings
            navBooking.style.display = (user.role_id === 1 || user.role_id === 3) ? 'inline-block' : 'none';
        }

        if (navComplaints) {
            // All logged-in users except Guest can view complaints; Guru reports, PIC manages
            navComplaints.style.display = (user.role_id !== 4) ? 'inline-block' : 'none';
        }

        if (navRooms) {
            // Admin (1) & PIC (2) can manage room details
            navRooms.style.display = (user.role_id === 1 || user.role_id === 2) ? 'inline-block' : 'none';
        }
    }

    getRoleBadgeClass(roleId) {
        switch(roleId) {
            case 1: return 'badge-danger'; // Waka / Admin
            case 2: return 'badge-warning'; // PIC
            case 3: return 'badge-success'; // Guru / Organisasi
            default: return 'badge-secondary'; // Tamu
        }
    }

    bindEvents() {
        // Navigation Tabs
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                e.preventDefault();
                document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                const targetView = tab.getAttribute('data-view');
                this.renderCurrentView(targetView);
            });
        });

        // Quick Login Buttons
        document.querySelectorAll('.btn-quick-login').forEach(btn => {
            btn.addEventListener('click', () => {
                const userId = Number(btn.getAttribute('data-user-id'));
                window.auth.quickLogin(userId);
                this.closeModal('modal-login');
                this.showToast('Login Berhasil', `Selamat datang, ${window.auth.getCurrentUser().fullname}`);
            });
        });

        // Modal triggers
        document.getElementById('btn-open-login')?.addEventListener('click', () => {
            this.openModal('modal-login');
        });

        document.getElementById('btn-logout')?.addEventListener('click', () => {
            window.auth.logout();
            this.showToast('Logout Berhasil', 'Anda telah masuk sebagai Tamu Publik.');
        });

        // Form Login Submit
        document.getElementById('form-login')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('login-username').value;
            const password = document.getElementById('login-password').value;
            const result = window.auth.login(username, password);

            if (result.success) {
                this.closeModal('modal-login');
                this.showToast('Login Berhasil', `Selamat datang, ${result.user.fullname}`);
            } else {
                alert(result.message);
            }
        });

        // Form Booking Submit
        document.getElementById('form-booking')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const roomId = document.getElementById('booking-room').value;
            const eventName = document.getElementById('booking-name').value;
            const date = document.getElementById('booking-date').value;
            const startTime = document.getElementById('booking-start').value;
            const endTime = document.getElementById('booking-end').value;

            const result = window.eventManager.submitBooking({
                room_id: roomId,
                event_name: eventName,
                date,
                start_time: startTime,
                end_time: endTime
            });

            if (result.success) {
                this.closeModal('modal-booking');
                this.showToast('Peminjaman Sukses', `Agenda "${eventName}" berhasil diajukan & disetujui!`);
                this.renderCurrentView(this.currentTab);
            } else {
                // Display prominent conflict alert
                alert(`⚠️ DETEKSI TABRAKAN WAKTU!\n\n${result.message}`);
            }
        });

        // Form Complaint Submit
        document.getElementById('form-complaint')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const roomId = document.getElementById('complaint-room').value;
            const description = document.getElementById('complaint-desc').value;

            const photoUrl = this.capturedPhotoUrl || document.getElementById('complaint-photo-file-url')?.value;

            const result = window.complaintManager.submitComplaint(roomId, description, photoUrl);

            if (result.success) {
                this.closeModal('modal-complaint');
                window.complaintManager.stopCamera();
                this.capturedPhotoUrl = null;
                this.showToast('Pengaduan Terkirim', 'Laporan kerusakan fasilitas telah dikirim ke PIC Ruangan.');
                this.renderCurrentView(this.currentTab);
            } else {
                alert(result.message);
            }
        });

        // Waka Override Form Submit
        document.getElementById('form-override')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const eventId = document.getElementById('override-event-id').value;
            const newRoomId = document.getElementById('override-target-room').value;
            const moveReason = document.getElementById('override-reason').value;

            const result = window.eventManager.overrideRoom(eventId, newRoomId, moveReason);

            if (result.success) {
                this.closeModal('modal-override');
                this.showToast('Pemindahan Ruangan Berhasil', 'Ruangan agenda telah dipindahkan dan notifikasi otomatis dikirim ke peminjam.');
                this.renderCurrentView(this.currentTab);
            } else {
                alert(`⚠️ GAGAL MEMINDAHKAN RUANGAN:\n\n${result.message}`);
            }
        });

        // Modal Close Buttons
        document.querySelectorAll('.modal-close, .btn-modal-cancel').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                if (modal) {
                    this.closeModal(modal.id);
                    window.complaintManager.stopCamera();
                }
            });
        });

        // Camera capture button listeners
        document.getElementById('btn-start-camera')?.addEventListener('click', async () => {
            const video = document.getElementById('camera-video');
            const previewContainer = document.getElementById('camera-preview-container');
            previewContainer.style.display = 'block';
            await window.complaintManager.startCamera(video);
        });

        document.getElementById('btn-snap-photo')?.addEventListener('click', () => {
            const video = document.getElementById('camera-video');
            const canvas = document.getElementById('camera-canvas');
            const imgPreview = document.getElementById('photo-preview-img');

            this.capturedPhotoUrl = window.complaintManager.captureFrame(video, canvas);
            if (this.capturedPhotoUrl) {
                imgPreview.src = this.capturedPhotoUrl;
                imgPreview.style.display = 'block';
                window.complaintManager.stopCamera();
                document.getElementById('camera-preview-container').style.display = 'none';
            }
        });

        // File upload input listener
        document.getElementById('complaint-photo-input')?.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    this.capturedPhotoUrl = event.target.result;
                    const imgPreview = document.getElementById('photo-preview-img');
                    imgPreview.src = this.capturedPhotoUrl;
                    imgPreview.style.display = 'block';
                };
                reader.readAsDataURL(file);
            }
        });

        // Reset Seed Button
        document.getElementById('btn-reset-seed')?.addEventListener('click', () => {
            if (confirm('Apakah Anda yakin ingin mereset seluruh data simulasi ke data awal?')) {
                window.db.resetToSeed();
                window.auth.setGuestSession();
                location.reload();
            }
        });
    }

    renderCurrentView(viewName) {
        this.currentTab = viewName;
        const mainContainer = document.getElementById('main-content-view');
        if (!mainContainer) return;

        if (viewName === 'calendar') {
            mainContainer.innerHTML = `<div id="calendar-wrapper" class="glass-card"></div>`;
            window.calendar.render('calendar-wrapper');
        } else if (viewName === 'booking') {
            this.renderBookingView(mainContainer);
        } else if (viewName === 'complaints') {
            this.renderComplaintsView(mainContainer);
        } else if (viewName === 'rooms') {
            this.renderRoomsView(mainContainer);
        }
    }

    renderBookingView(container) {
        const events = window.db.getEvents();
        const rooms = window.db.getRooms();
        const currentUser = window.auth.getCurrentUser();

        let html = `
            <div class="view-header">
                <div>
                    <h2>📋 Pengajuan & Jadwal Peminjaman Ruangan</h2>
                    <p class="text-muted">Kelola agenda sekolah dan pastikan tidak ada tabrakan waktu.</p>
                </div>
                ${(window.auth.isAdmin() || window.auth.isGuru()) ? `
                    <button class="btn btn-primary" id="btn-open-booking-modal">
                        ➕ Ajukan Peminjaman Ruang
                    </button>
                ` : ''}
            </div>

            <div class="card-grid">
                ${events.map(event => {
                    const room = rooms.find(r => r.id === event.room_id);
                    const creator = window.db.getUserById(event.pic_id);
                    const isCreator = currentUser && currentUser.id === event.pic_id;

                    return `
                        <div class="glass-card event-card ${event.status === 'moved' ? 'border-warning' : ''}">
                            <div class="card-header">
                                <h3>${event.event_name}</h3>
                                <span class="badge ${event.status === 'moved' ? 'badge-warning' : 'badge-success'}">
                                    ${event.status === 'moved' ? '🔄 Dipindahkan Waka' : '✓ Disetujui'}
                                </span>
                            </div>
                            <div class="card-body">
                                <p>📍 <strong>Ruangan:</strong> ${room ? room.room_name : 'Ruang'}</p>
                                <p>📅 <strong>Tanggal:</strong> ${event.date}</p>
                                <p>⏰ <strong>Waktu:</strong> ${event.start_time} - ${event.end_time} WIB</p>
                                <p>👤 <strong>Peminjam:</strong> ${creator ? creator.fullname : 'Pengguna'}</p>
                                ${event.move_reason ? `
                                    <div class="alert alert-warning mt-2">
                                        💬 <strong>Alasan Pemindahan Waka:</strong> "${event.move_reason}"
                                    </div>
                                ` : ''}
                            </div>
                            ${window.auth.isAdmin() ? `
                                <div class="card-footer">
                                    <button class="btn btn-warning btn-sm btn-override-event" data-event-id="${event.id}">
                                        🔄 Pindahkan Ruangan (Waka Veto)
                                    </button>
                                </div>
                            ` : ''}
                        </div>
                    `;
                }).join('')}
            </div>
        `;

        container.innerHTML = html;

        document.getElementById('btn-open-booking-modal')?.addEventListener('click', () => {
            this.openBookingModal();
        });

        container.querySelectorAll('.btn-override-event').forEach(btn => {
            btn.addEventListener('click', () => {
                const eventId = btn.getAttribute('data-event-id');
                this.openOverrideModal(eventId);
            });
        });
    }

    renderComplaintsView(container) {
        const complaints = window.complaintManager.getComplaintsForCurrentUser();
        const rooms = window.db.getRooms();
        const isPIC = window.auth.isPIC();
        const isAdmin = window.auth.isAdmin();

        let html = `
            <div class="view-header">
                <div>
                    <h2>🛠️ Pengaduan Kerusakan & Status Fasilitas</h2>
                    <p class="text-muted">${isPIC ? 'Daftar pengaduan pada ruangan yang Anda kelola.' : 'Pantau dan laporkan kerusakan sarana prasarana sekolah.'}</p>
                </div>
                ${window.auth.isGuru() ? `
                    <button class="btn btn-danger" id="btn-open-complaint-modal">
                        📷 Laporkan Kerusakan Fasilitas
                    </button>
                ` : ''}
            </div>

            <div class="complaints-list">
                ${complaints.length === 0 ? `
                    <div class="empty-state glass-card">
                        <p>🎉 Tidak ada laporan kerusakan fasilitas aktif saat ini.</p>
                    </div>
                ` : complaints.map(c => {
                    const room = rooms.find(r => r.id === c.room_id);
                    const reporter = window.db.getUserById(c.reporter_id);
                    const picUser = window.db.getUserById(room ? room.pic_id : null);

                    const statusBadge = c.status_repair === 'Sudah Diperbaiki' ? 'badge-success' :
                                       c.status_repair === 'Menunggu Spare Part' ? 'badge-warning' : 'badge-danger';

                    return `
                        <div class="glass-card complaint-card">
                            <div class="complaint-img-container">
                                <img src="${c.photo_path}" alt="Bukti Kerusakan" class="complaint-img" onclick="window.app.previewImage('${c.photo_path}')" />
                            </div>
                            <div class="complaint-details">
                                <div class="card-header">
                                    <h3>📍 ${room ? room.room_name : 'Ruangan'}</h3>
                                    <span class="badge ${statusBadge}">${c.status_repair}</span>
                                </div>
                                <p class="complaint-desc">${c.description}</p>
                                <div class="complaint-meta">
                                    <span>👤 Pelapor: <strong>${reporter ? reporter.fullname : 'Guru'}</strong></span>
                                    <span>👮 PIC Ruang: <strong>${picUser ? picUser.fullname : '-'}</strong></span>
                                    <span>🕒 Waktu: ${c.reported_at}</span>
                                </div>

                                <div class="complaint-actions mt-3">
                                    ${(isPIC && room && room.pic_id === window.auth.getCurrentUser().id) ? `
                                        <div class="status-updater">
                                            <label><strong>Ubah Status (PIC):</strong></label>
                                            <div class="btn-group-sm">
                                                <button class="btn btn-sm btn-outline-danger ${c.status_repair === 'Belum Diperbaiki' ? 'active' : ''}" onclick="window.app.updateRepairStatus(${c.id}, 'Belum Diperbaiki')">Belum Diperbaiki</button>
                                                <button class="btn btn-sm btn-outline-warning ${c.status_repair === 'Menunggu Spare Part' ? 'active' : ''}" onclick="window.app.updateRepairStatus(${c.id}, 'Menunggu Spare Part')">Menunggu Spare Part</button>
                                                <button class="btn btn-sm btn-outline-success ${c.status_repair === 'Sudah Diperbaiki' ? 'active' : ''}" onclick="window.app.updateRepairStatus(${c.id}, 'Sudah Diperbaiki')">Sudah Diperbaiki</button>
                                            </div>
                                        </div>
                                    ` : ''}

                                    ${isAdmin ? `
                                        <button class="btn btn-whatsapp btn-sm mt-2" onclick="window.app.sendWhatsAppWarning(${c.id})">
                                            💬 Kirim Pesan Peringatan WA ke PIC
                                        </button>
                                    ` : ''}
                                </div>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;

        container.innerHTML = html;

        document.getElementById('btn-open-complaint-modal')?.addEventListener('click', () => {
            this.openComplaintModal();
        });
    }

    renderRoomsView(container) {
        const rooms = window.db.getRooms();
        const users = window.db.getUsers();

        let html = `
            <div class="view-header">
                <div>
                    <h2>🏫 Master Data Ruangan & Delegasi PIC</h2>
                    <p class="text-muted">Pemetaan penugasan PIC Ruang (One-to-Many).</p>
                </div>
            </div>

            <div class="table-responsive glass-card">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>No</th>
                            <th>Nama Ruangan</th>
                            <th>Kapasitas</th>
                            <th>Lokasi</th>
                            <th>PIC Ruangan (Penanggung Jawab)</th>
                            <th>No. WhatsApp PIC</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rooms.map((r, i) => {
                            const pic = users.find(u => u.id === r.pic_id);
                            return `
                                <tr>
                                    <td>${i + 1}</td>
                                    <td><strong>${r.room_name}</strong></td>
                                    <td>${r.capacity} Kursi</td>
                                    <td>${r.location}</td>
                                    <td><span class="badge badge-info">${pic ? pic.fullname : 'Belum Ditentukan'}</span></td>
                                    <td>${pic ? pic.phone_number : '-'}</td>
                                    <td><span class="badge badge-success">Aktif</span></td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        `;

        container.innerHTML = html;
    }

    // Modal Helpers
    openBookingModal(preselectedDate = '') {
        const roomSelect = document.getElementById('booking-room');
        const rooms = window.db.getRooms();
        roomSelect.innerHTML = rooms.map(r => `<option value="${r.id}">${r.room_name} (${r.location} - Kap: ${r.capacity})</option>`).join('');

        if (preselectedDate) {
            document.getElementById('booking-date').value = preselectedDate;
        } else {
            document.getElementById('booking-date').value = new Date().toISOString().split('T')[0];
        }

        this.openModal('modal-booking');
    }

    openComplaintModal() {
        const roomSelect = document.getElementById('complaint-room');
        const rooms = window.db.getRooms();
        roomSelect.innerHTML = rooms.map(r => `<option value="${r.id}">${r.room_name}</option>`).join('');

        this.capturedPhotoUrl = null;
        document.getElementById('photo-preview-img').style.display = 'none';

        this.openModal('modal-complaint');
    }

    openOverrideModal(eventId) {
        const event = window.db.getEvents().find(e => e.id === Number(eventId));
        if (!event) return;

        document.getElementById('override-event-id').value = eventId;
        document.getElementById('override-event-title').textContent = event.event_name;
        document.getElementById('override-event-info').textContent = `${event.date} (${event.start_time} - ${event.end_time})`;

        const targetSelect = document.getElementById('override-target-room');
        const rooms = window.db.getRooms().filter(r => r.id !== event.room_id);

        targetSelect.innerHTML = rooms.map(r => `<option value="${r.id}">${r.room_name} (${r.location})</option>`).join('');
        document.getElementById('override-reason').value = '';

        this.openModal('modal-override');
    }

    showDayAgendaModal(dateStr) {
        const events = window.db.getEvents().filter(e => e.date === dateStr);
        const rooms = window.db.getRooms();

        let modalContent = `
            <div class="day-agenda-header">
                <h3>📅 Agenda Sekolah pada ${dateStr}</h3>
                <span class="text-muted">${events.length} Agenda Terjadwal</span>
            </div>
            <div class="day-agenda-list mt-3">
                ${events.length === 0 ? `<p class="text-muted">Tidak ada agenda pada tanggal ini.</p>` :
                    events.map(e => {
                        const room = rooms.find(r => r.id === e.room_id);
                        return `
                            <div class="glass-card event-item mb-2 p-2">
                                <div class="d-flex justify-content-between align-items-center">
                                    <strong>${e.event_name}</strong>
                                    <span class="badge ${e.status === 'moved' ? 'badge-warning' : 'badge-success'}">${e.start_time} - ${e.end_time}</span>
                                </div>
                                <div class="text-sm mt-1">📍 ${room ? room.room_name : 'Ruang'}</div>
                                ${e.move_reason ? `<div class="text-warning text-xs mt-1">💬 Alasan Pindah: ${e.move_reason}</div>` : ''}
                            </div>
                        `;
                    }).join('')
                }
            </div>
            ${(window.auth.isGuru() || window.auth.isAdmin()) ? `
                <button class="btn btn-primary btn-sm mt-3 w-100" onclick="window.app.closeModal('modal-day-agenda'); window.app.openBookingModal('${dateStr}')">
                    ➕ Ajukan Peminjaman pada Tanggal Ini
                </button>
            ` : ''}
        `;

        document.getElementById('day-agenda-body').innerHTML = modalContent;
        this.openModal('modal-day-agenda');
    }

    updateRepairStatus(complaintId, newStatus) {
        const res = window.complaintManager.updateStatus(complaintId, newStatus);
        if (res.success) {
            this.showToast('Status Diperbarui', res.message);
            this.renderCurrentView(this.currentTab);
        } else {
            alert(res.message);
        }
    }

    sendWhatsAppWarning(complaintId) {
        window.complaintManager.triggerWhatsAppWarning(complaintId);
    }

    previewImage(src) {
        document.getElementById('modal-img-preview-src').src = src;
        this.openModal('modal-img-preview');
    }

    openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) modal.classList.add('active');
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) modal.classList.remove('active');
    }

    showToast(title, message) {
        const container = document.getElementById('toast-container') || window.notifications.createContainer();
        const toast = document.createElement('div');
        toast.className = 'toast toast-success animate-slide-in';
        toast.innerHTML = `
            <div class="toast-header">
                <strong>${title}</strong>
                <button class="toast-close">&times;</button>
            </div>
            <div class="toast-body">${message}</div>
        `;
        toast.querySelector('.toast-close').addEventListener('click', () => toast.remove());
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }
}

window.app = new RapiApp();
