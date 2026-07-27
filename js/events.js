/**
 * RAPI-Sekolah Event & Room Booking Manager
 * Implements Conflict Prevention Algorithm & Waka Room Overriding
 */
class RapiEventManager {
    constructor() {}

    /**
     * Submit new room booking with conflict prevention
     */
    submitBooking(formData) {
        const currentUser = window.auth.getCurrentUser();
        if (!currentUser || window.auth.isGuest()) {
            return { success: false, message: 'Anda harus login untuk melakukan peminjaman ruangan.' };
        }

        const { room_id, event_name, date, start_time, end_time } = formData;

        // 1. Core Algorithm: Check time conflict
        const conflict = window.db.checkTimeConflict(room_id, date, start_time, end_time);
        if (conflict.hasConflict) {
            return {
                success: false,
                isConflict: true,
                message: conflict.message
            };
        }

        // 2. Add event to DB
        const newEvent = window.db.addEvent({
            room_id: Number(room_id),
            pic_id: currentUser.id,
            event_name: event_name.trim(),
            date,
            start_time,
            end_time,
            status: 'approved', // Auto-approved by default in this flow or pending
            approved_by: window.auth.isAdmin() ? currentUser.id : 1,
            move_reason: null
        });

        return { success: true, event: newEvent };
    }

    /**
     * Waka/Admin Room Override with Mandatory Move Reason
     */
    overrideRoom(eventId, newRoomId, moveReason) {
        if (!window.auth.isAdmin()) {
            return { success: false, message: 'Hanya Waka/Admin yang berhak memindahkan ruangan!' };
        }

        if (!moveReason || !moveReason.trim()) {
            return { success: false, message: 'Alasan pemindahan ruangan wajib diisi!' };
        }

        const adminUser = window.auth.getCurrentUser();
        const result = window.db.overrideEventRoom(eventId, newRoomId, moveReason.trim(), adminUser.id);
        
        if (result.success) {
            // Trigger dynamic notification update
            window.dispatchEvent(new CustomEvent('events:overridden', { detail: result.notification }));
        }

        return result;
    }
}

window.eventManager = new RapiEventManager();
