/**
 * RAPI-Sekolah Complaints & Facility Damage Management
 * Features: Realtime camera/photo upload, PIC room delegation filter, 3-state repair status, WhatsApp warning escalation
 */
class RapiComplaintManager {
    constructor() {
        this.activeStream = null;
    }

    /**
     * Submit facility damage complaint
     */
    submitComplaint(roomId, description, photoDataUrl) {
        const currentUser = window.auth.getCurrentUser();
        if (!currentUser || window.auth.isGuest()) {
            return { success: false, message: 'Anda harus login sebagai Guru / Organisasi untuk melaporkan kerusakan.' };
        }

        if (!description || !description.trim()) {
            return { success: false, message: 'Deskripsi kerusakan wajib diisi.' };
        }

        const room = window.db.getRoomById(roomId);
        if (!room) {
            return { success: false, message: 'Ruangan tidak valid.' };
        }

        const defaultPhoto = 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=500&auto=format&fit=crop&q=60';

        const newComplaint = window.db.addComplaint({
            room_id: Number(roomId),
            reporter_id: currentUser.id,
            description: description.trim(),
            photo_path: photoDataUrl || defaultPhoto,
            status_repair: 'Belum Diperbaiki',
            handler_id: room.pic_id // Default handler is assigned PIC for this room
        });

        return { success: true, complaint: newComplaint };
    }

    /**
     * Get complaints filtered by user role:
     * - PIC Ruang only sees complaints for rooms where pic_id === user.id (1-to-Many delegation)
     * - Waka/Admin & Guru sees all complaints
     */
    getComplaintsForCurrentUser() {
        const currentUser = window.auth.getCurrentUser();
        const allComplaints = window.db.getComplaints();

        if (window.auth.isPIC()) {
            // Get all rooms managed by this PIC
            const myRooms = window.db.getRooms().filter(r => r.pic_id === currentUser.id).map(r => r.id);
            return allComplaints.filter(c => myRooms.includes(Number(c.room_id)));
        }

        return allComplaints;
    }

    /**
     * Update Repair Status Workflow
     */
    updateStatus(complaintId, newStatus) {
        const currentUser = window.auth.getCurrentUser();
        const complaint = window.db.getComplaints().find(c => c.id === Number(complaintId));

        if (!complaint) return { success: false, message: 'Pengaduan tidak ditemukan.' };

        // Verify if user is assigned PIC for this room (or Admin)
        const room = window.db.getRoomById(complaint.room_id);
        if (window.auth.isPIC() && room.pic_id !== currentUser.id) {
            return { success: false, message: 'Anda hanya dapat mengubah status ruangan yang didelegasikan kepada Anda!' };
        }

        const updated = window.db.updateComplaintStatus(complaintId, newStatus, currentUser.id);
        if (updated) {
            return { success: true, message: `Status berhasil diubah menjadi: ${newStatus}` };
        }
        return { success: false, message: 'Gagal memperbarui status.' };
    }

    /**
     * WhatsApp Warning Escalation Generator
     */
    triggerWhatsAppWarning(complaintId) {
        const complaint = window.db.getComplaints().find(c => c.id === Number(complaintId));
        if (!complaint) return { success: false, message: 'Pengaduan tidak ditemukan.' };

        const room = window.db.getRoomById(complaint.room_id);
        const picUser = window.db.getUserById(room ? room.pic_id : null);

        if (!picUser || !picUser.phone_number) {
            return { success: false, message: 'Nomor WhatsApp PIC tidak ditemukan.' };
        }

        const message = `*PERINGATAN WAKA SARPRAS RAPI-SEKOLAH*\n\n` +
            `Halo Bpk/Ibu *${picUser.fullname}* (PIC Ruang),\n` +
            `Terdapat pengaduan kerusakan di *${room ? room.room_name : 'Ruangan'}* yang membutuhkan tindakan segera:\n\n` +
            `📌 *Kerusakan:* ${complaint.description}\n` +
            `⚠️ *Status:* ${complaint.status_repair}\n` +
            `📅 *Tanggal Lapor:* ${complaint.reported_at}\n\n` +
            `Mohon segera ditindaklanjuti dan diperbarui statusnya pada sistem RAPI-Sekolah. Terima kasih!`;

        const encodedMsg = encodeURIComponent(message);
        const waUrl = `https://wa.me/${picUser.phone_number}?text=${encodedMsg}`;

        // Open WhatsApp window
        window.open(waUrl, '_blank');
        return { success: true, waUrl };
    }

    // Camera Handler Helpers
    async startCamera(videoElement) {
        try {
            if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
                this.activeStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
                videoElement.srcObject = this.activeStream;
                await videoElement.play();
                return true;
            }
        } catch (e) {
            console.warn('Camera access error:', e);
            return false;
        }
        return false;
    }

    stopCamera() {
        if (this.activeStream) {
            this.activeStream.getTracks().forEach(track => track.stop());
            this.activeStream = null;
        }
    }

    captureFrame(videoElement, canvasElement) {
        if (!videoElement || !canvasElement) return null;
        const context = canvasElement.getContext('2d');
        canvasElement.width = videoElement.videoWidth || 640;
        canvasElement.height = videoElement.videoHeight || 480;
        context.drawImage(videoElement, 0, 0, canvasElement.width, canvasElement.height);
        return canvasElement.toDataURL('image/jpeg', 0.8);
    }
}

window.complaintManager = new RapiComplaintManager();
