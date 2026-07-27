/**
 * RAPI-Sekolah Database Module (LocalStorage Persistence)
 * Tables: roles, users, rooms, events, complaints, notifications
 */
class RapiDatabase {
    constructor() {
        this.STORAGE_KEY = 'RAPI_SEKOLAH_DB_V1';
        this.init();
    }

    init() {
        if (!localStorage.getItem(this.STORAGE_KEY)) {
            this.seed();
        }
    }

    getData() {
        try {
            return JSON.parse(localStorage.getItem(this.STORAGE_KEY)) || {};
        } catch (e) {
            console.error("Database parse error, re-seeding", e);
            this.seed();
            return JSON.parse(localStorage.getItem(this.STORAGE_KEY));
        }
    }

    saveData(data) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    }

    resetToSeed() {
        this.seed();
    }

    seed() {
        const today = new Date().toISOString().split('T')[0];
        const tomorrowDate = new Date(Date.now() + 86400000).toISOString().split('T')[0];
        const dayAfterDate = new Date(Date.now() + 172800000).toISOString().split('T')[0];

        const initialData = {
            roles: [
                { id: 1, role_name: 'Waka / Admin' },
                { id: 2, role_name: 'PIC Ruang' },
                { id: 3, role_name: 'Guru / Organisasi' },
                { id: 4, role_name: 'Siswa / Tamu' }
            ],
            users: [
                { id: 1, username: 'waka_admin', password: '123', fullname: 'Drs. H. Ahmad Wijaya, M.Pd (Waka Sarpras)', phone_number: '6281234567890', role_id: 1 },
                { id: 2, username: 'pic_budi', password: '123', fullname: 'Budi Santoso, S.Kom (PIC Lab Komputer)', phone_number: '6281987654321', role_id: 2 },
                { id: 3, username: 'pic_siti', password: '123', fullname: 'Siti Rahmawati, S.T (PIC Aula & R. Rapat)', phone_number: '6281555666777', role_id: 2 },
                { id: 4, username: 'guru_dewi', password: '123', fullname: 'Dewi Lestari, S.Pd (Guru Bahasa)', phone_number: '6281777888999', role_id: 3 },
                { id: 5, username: 'osis_andri', password: '123', fullname: 'Andri Pratama (Ketua OSIS)', phone_number: '6281333444555', role_id: 3 },
                { id: 6, username: 'tamu_siswa', password: '123', fullname: 'Pengunjung / Tamu Publik', phone_number: '6281000000000', role_id: 4 }
            ],
            rooms: [
                { id: 1, room_name: 'Lab Komputer 1', capacity: 40, location: 'Gedung B Lt. 2', pic_id: 2, is_active: true },
                { id: 2, room_name: 'Lab Komputer 2', capacity: 36, location: 'Gedung B Lt. 2', pic_id: 2, is_active: true },
                { id: 3, room_name: 'Aula Utama Sekolah', capacity: 250, location: 'Gedung Utama Lt. 1', pic_id: 3, is_active: true },
                { id: 4, room_name: 'Ruang Rapat Guru', capacity: 50, location: 'Gedung A Lt. 1', pic_id: 3, is_active: true },
                { id: 5, room_name: 'Ruang Multimedia', capacity: 60, location: 'Gedung C Lt. 3', pic_id: 2, is_active: true }
            ],
            events: [
                {
                    id: 1,
                    room_id: 1,
                    pic_id: 4, // Creator (Dewi Lestari)
                    event_name: 'Praktikum Uji Koding RPL Kelas XII',
                    date: today,
                    start_time: '08:00',
                    end_time: '11:00',
                    status: 'approved',
                    approved_by: 1,
                    move_reason: null
                },
                {
                    id: 2,
                    room_id: 3,
                    pic_id: 5, // Creator (Andri OSIS)
                    event_name: 'Gladi Bersih Pentas Seni OSIS',
                    date: tomorrowDate,
                    start_time: '13:00',
                    end_time: '16:00',
                    status: 'approved',
                    approved_by: 1,
                    move_reason: null
                },
                {
                    id: 3,
                    room_id: 4,
                    pic_id: 4, // Creator (Dewi Lestari)
                    event_name: 'Rapat Koordinasi Kelompok Kerja Guru',
                    date: dayAfterDate,
                    start_time: '09:00',
                    end_time: '11:30',
                    status: 'approved',
                    approved_by: 1,
                    move_reason: null
                }
            ],
            complaints: [
                {
                    id: 1,
                    room_id: 1, // Lab Komputer 1 (PIC Budi)
                    reporter_id: 4, // Guru Dewi
                    description: 'Air Conditioner (AC) sebelah timur meneteskan air ke meja unit 05.',
                    photo_path: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=500&auto=format&fit=crop&q=60',
                    status_repair: 'Belum Diperbaiki',
                    handler_id: 2,
                    reported_at: today + ' 08:30'
                },
                {
                    id: 2,
                    room_id: 3, // Aula Utama (PIC Siti)
                    reporter_id: 5, // OSIS Andri
                    description: 'Proyektor tengah panggung tidak menampilkan gambar (lampu indikator merah berkedip).',
                    photo_path: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=500&auto=format&fit=crop&q=60',
                    status_repair: 'Menunggu Spare Part',
                    handler_id: 3,
                    reported_at: today + ' 10:15'
                },
                {
                    id: 3,
                    room_id: 4, // Ruang Rapat (PIC Siti)
                    reporter_id: 4, // Guru Dewi
                    description: 'Mikrofon nirkabel nomor 02 suara putus-putus dan kresek.',
                    photo_path: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=500&auto=format&fit=crop&q=60',
                    status_repair: 'Sudah Diperbaiki',
                    handler_id: 3,
                    reported_at: today + ' 07:45'
                }
            ],
            notifications: []
        };

        this.saveData(initialData);
    }

    // --- READ HELPERS ---
    getUsers() { return this.getData().users || []; }
    getUserById(id) { return this.getUsers().find(u => u.id === Number(id)); }
    getRoles() { return this.getData().roles || []; }
    getRooms() { return this.getData().rooms || []; }
    getRoomById(id) { return this.getRooms().find(r => r.id === Number(id)); }
    getEvents() { return this.getData().events || []; }
    getComplaints() { return this.getData().complaints || []; }
    getNotifications() { return this.getData().notifications || []; }

    // --- CONFLICT PREVENTION ALGORITHM ---
    /**
     * Checks if booking time conflicts with an existing event for the same room and date.
     * Overlap condition: startA < endB && endA > startB
     */
    checkTimeConflict(roomId, dateStr, startTimeStr, endTimeStr, excludeEventId = null) {
        const events = this.getEvents();
        const startMinutes = this.timeToMinutes(startTimeStr);
        const endMinutes = this.timeToMinutes(endTimeStr);

        if (endMinutes <= startMinutes) {
            return { hasConflict: true, message: 'Jam selesai harus lebih akhir daripada jam mulai.' };
        }

        const conflictingEvent = events.find(event => {
            if (excludeEventId && event.id === Number(excludeEventId)) return false;
            if (Number(event.room_id) !== Number(roomId)) return false;
            if (event.date !== dateStr) return false;
            if (event.status === 'rejected') return false;

            const existingStart = this.timeToMinutes(event.start_time);
            const existingEnd = this.timeToMinutes(event.end_time);

            // Time Overlap check: startA < endB && endA > startB
            return (startMinutes < existingEnd && endMinutes > existingStart);
        });

        if (conflictingEvent) {
            const room = this.getRoomById(roomId);
            return {
                hasConflict: true,
                message: `Waktu bertabrakan dengan agenda "${conflictingEvent.event_name}" (${conflictingEvent.start_time} - ${conflictingEvent.end_time}) di ${room ? room.room_name : 'Ruangan'}!`,
                conflictingEvent
            };
        }

        return { hasConflict: false };
    }

    timeToMinutes(timeStr) {
        if (!timeStr) return 0;
        const [h, m] = timeStr.split(':').map(Number);
        return h * 60 + m;
    }

    // --- WRITE OPERATIONS ---
    addEvent(eventObj) {
        const db = this.getData();
        eventObj.id = Date.now();
        db.events.push(eventObj);
        this.saveData(db);
        return eventObj;
    }

    updateEvent(updatedEvent) {
        const db = this.getData();
        const idx = db.events.findIndex(e => e.id === Number(updatedEvent.id));
        if (idx !== -1) {
            db.events[idx] = { ...db.events[idx], ...updatedEvent };
            this.saveData(db);
            return true;
        }
        return false;
    }

    /**
     * Waka/Admin Veto Power: Overrides room booking and generates notification for user
     */
    overrideEventRoom(eventId, newRoomId, moveReason, adminUserId) {
        const db = this.getData();
        const event = db.events.find(e => e.id === Number(eventId));
        if (!event) return { success: false, message: 'Agenda tidak ditemukan.' };

        // Conflict check on new room
        const conflict = this.checkTimeConflict(newRoomId, event.date, event.start_time, event.end_time, eventId);
        if (conflict.hasConflict) {
            return { success: false, message: `Gagal memindahkan: ${conflict.message}` };
        }

        const oldRoom = this.getRoomById(event.room_id);
        const newRoom = this.getRoomById(newRoomId);

        event.room_id = Number(newRoomId);
        event.move_reason = moveReason;
        event.status = 'moved';

        // Log notification for event creator (Guru/Organisasi)
        const notification = {
            id: Date.now(),
            user_id: event.pic_id, // Owner of booking
            event_id: event.id,
            event_name: event.event_name,
            old_room_name: oldRoom ? oldRoom.room_name : 'Ruang Lama',
            new_room_name: newRoom ? newRoom.room_name : 'Ruang Baru',
            move_reason: moveReason,
            date: event.date,
            time: `${event.start_time} - ${event.end_time}`,
            created_at: new Date().toLocaleString('id-ID'),
            is_read: false
        };

        db.notifications.unshift(notification);
        this.saveData(db);

        return { success: true, notification };
    }

    addComplaint(complaintObj) {
        const db = this.getData();
        complaintObj.id = Date.now();
        complaintObj.reported_at = new Date().toLocaleString('id-ID');
        db.complaints.unshift(complaintObj);
        this.saveData(db);
        return complaintObj;
    }

    updateComplaintStatus(complaintId, newStatus, handlerId) {
        const db = this.getData();
        const complaint = db.complaints.find(c => c.id === Number(complaintId));
        if (complaint) {
            complaint.status_repair = newStatus;
            if (handlerId) complaint.handler_id = Number(handlerId);
            this.saveData(db);
            return true;
        }
        return false;
    }

    markNotificationRead(notificationId) {
        const db = this.getData();
        const notif = db.notifications.find(n => n.id === Number(notificationId));
        if (notif) {
            notif.is_read = true;
            this.saveData(db);
        }
    }
}

window.db = new RapiDatabase();
