/**
 * RAPI-Sekolah Interactive Calendar Component
 */
class RapiCalendar {
    constructor() {
        this.currentDate = new Date();
        this.selectedRoomId = 'all';
    }

    render(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();

        const monthNames = [
            'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
            'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
        ];

        const rooms = window.db.getRooms();
        const events = window.db.getEvents();

        // Filter events by room
        const filteredEvents = events.filter(e => {
            if (this.selectedRoomId === 'all') return true;
            return Number(e.room_id) === Number(this.selectedRoomId);
        });

        // Calendar math
        const firstDayIndex = new Date(year, month, 1).getDay();
        const totalDays = new Date(year, month + 1, 0).getDate();
        const todayStr = new Date().toISOString().split('T')[0];

        let html = `
            <div class="calendar-header">
                <div class="calendar-title-group">
                    <h2>📅 ${monthNames[month]} ${year}</h2>
                    <span class="badge badge-info">${window.auth.getRoleName()} Mode</span>
                </div>
                <div class="calendar-controls">
                    <div class="filter-group">
                        <label for="room-filter">Filter Ruangan:</label>
                        <select id="room-filter" class="form-control-sm">
                            <option value="all" ${this.selectedRoomId === 'all' ? 'selected' : ''}>Semua Ruangan</option>
                            ${rooms.map(r => `<option value="${r.id}" ${Number(this.selectedRoomId) === r.id ? 'selected' : ''}>${r.room_name}</option>`).join('')}
                        </select>
                    </div>
                    <div class="nav-buttons">
                        <button id="cal-prev" class="btn btn-secondary btn-sm">◀️ Prev</button>
                        <button id="cal-today" class="btn btn-outline btn-sm">Hari Ini</button>
                        <button id="cal-next" class="btn btn-secondary btn-sm">Next ▶️</button>
                    </div>
                </div>
            </div>

            <div class="calendar-grid">
                <div class="calendar-day-head">Minggu</div>
                <div class="calendar-day-head">Senin</div>
                <div class="calendar-day-head">Selasa</div>
                <div class="calendar-day-head">Rabu</div>
                <div class="calendar-day-head">Kamis</div>
                <div class="calendar-day-head">Jumat</div>
                <div class="calendar-day-head">Sabtu</div>
        `;

        // Empty cells before day 1
        for (let i = 0; i < firstDayIndex; i++) {
            html += `<div class="calendar-cell empty"></div>`;
        }

        // Days of month
        for (let day = 1; day <= totalDays; day++) {
            const dateFormatted = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const isToday = dateFormatted === todayStr;

            const dayEvents = filteredEvents.filter(e => e.date === dateFormatted);

            html += `
                <div class="calendar-cell ${isToday ? 'today' : ''}" data-date="${dateFormatted}">
                    <div class="cell-day-num">${day}</div>
                    <div class="cell-events-list">
                        ${dayEvents.slice(0, 3).map(e => {
                            const room = window.db.getRoomById(e.room_id);
                            const roomName = room ? room.room_name : 'Ruang';
                            const badgeClass = e.status === 'moved' ? 'badge-warning' : 'badge-primary';
                            return `<div class="event-pill ${badgeClass}" title="${e.event_name} (${e.start_time}-${e.end_time})">
                                <strong>${e.start_time}</strong> ${e.event_name} <span class="room-tag">[${roomName}]</span>
                            </div>`;
                        }).join('')}
                        ${dayEvents.length > 3 ? `<div class="more-events">+${dayEvents.length - 3} agenda lagi</div>` : ''}
                    </div>
                </div>
            `;
        }

        html += `</div>`;
        container.innerHTML = html;

        this.bindEvents(containerId);
    }

    bindEvents(containerId) {
        document.getElementById('cal-prev')?.addEventListener('click', () => {
            this.currentDate.setMonth(this.currentDate.getMonth() - 1);
            this.render(containerId);
        });

        document.getElementById('cal-next')?.addEventListener('click', () => {
            this.currentDate.setMonth(this.currentDate.getMonth() + 1);
            this.render(containerId);
        });

        document.getElementById('cal-today')?.addEventListener('click', () => {
            this.currentDate = new Date();
            this.render(containerId);
        });

        document.getElementById('room-filter')?.addEventListener('change', (e) => {
            this.selectedRoomId = e.target.value;
            this.render(containerId);
        });

        // Click cell to open day detail
        document.querySelectorAll('.calendar-cell:not(.empty)').forEach(cell => {
            cell.addEventListener('click', () => {
                const date = cell.getAttribute('data-date');
                if (date) {
                    window.app.showDayAgendaModal(date);
                }
            });
        });
    }
}

window.calendar = new RapiCalendar();
