// =========================================================
// TIMETABLE PAGE JS
// =========================================================

function selectDay(button, dayCode) {
    document.querySelectorAll(".tt-day").forEach(btn => btn.classList.remove("active"));
    button.classList.add("active");

    const grid = document.getElementById("scheduleGrid");
    if (!grid) return;

    if (dayCode === "Tue") {
        grid.innerHTML = `
            <div class="tt-card">
                <div class="tt-time">09:15 AM - 10:15 AM</div>
                <div class="tt-details">
                    <h3>Software Engineering</h3>
                    <p><i class="fa-solid fa-location-dot"></i> Room 302 · Prof. K. N. Joshi</p>
                </div>
                <span class="tt-badge active">Lecture</span>
            </div>
            <div class="tt-card">
                <div class="tt-time">10:15 AM - 11:15 AM</div>
                <div class="tt-details">
                    <h3>Database Management Systems</h3>
                    <p><i class="fa-solid fa-location-dot"></i> Room 302 · Prof. A. R. Sharma</p>
                </div>
                <span class="tt-badge active">Lecture</span>
            </div>
        `;
    } else {
        grid.innerHTML = `
            <div class="tt-card">
                <div class="tt-time">09:15 AM - 10:15 AM</div>
                <div class="tt-details">
                    <h3>Database Management Systems</h3>
                    <p><i class="fa-solid fa-location-dot"></i> Room 302 · Prof. A. R. Sharma</p>
                </div>
                <span class="tt-badge active">Lecture</span>
            </div>
            <div class="tt-card">
                <div class="tt-time">10:15 AM - 11:15 AM</div>
                <div class="tt-details">
                    <h3>Computer Networks & Security</h3>
                    <p><i class="fa-solid fa-location-dot"></i> Room 305 · Prof. V. K. Patil</p>
                </div>
                <span class="tt-badge active">Lecture</span>
            </div>
            <div class="tt-card">
                <div class="tt-time">11:30 AM - 01:30 PM</div>
                <div class="tt-details">
                    <h3>Web Technologies Lab</h3>
                    <p><i class="fa-solid fa-laptop-code"></i> Lab 4 · Dr. S. Mehta</p>
                </div>
                <span class="tt-badge lab">Practical</span>
            </div>
        `;
    }
}
