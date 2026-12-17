// =========================================================
// ELEMENTS
// =========================================================

const profileButton =
    document.getElementById("profileButton");

const profileDropdown =
    document.getElementById("profileDropdown");

const searchInput =
    document.getElementById("searchInput");

const toast =
    document.getElementById("toast");

const toastText =
    document.getElementById("toastText");

const logoutBtn =
    document.getElementById("logoutBtn");

const dropdownLogout =
    document.getElementById("dropdownLogout");


// =========================================================
// TOAST FUNCTION
// =========================================================

function showToast(message) {

    toastText.textContent = message;

    toast.classList.add("show");

    setTimeout(() => {

        toast.classList.remove("show");

    }, 2300);
}


// =========================================================
// PROFILE DROPDOWN
// =========================================================

profileButton.addEventListener("click", function(event) {

    event.stopPropagation();

    profileDropdown.classList.toggle("show");

});


// Close dropdown when clicking outside

document.addEventListener("click", function(event) {

    if (
        !profileDropdown.contains(event.target) &&
        !profileButton.contains(event.target)
    ) {

        profileDropdown.classList.remove("show");

    }

});


// =========================================================
// SIDEBAR NAVIGATION
// =========================================================

const navItems = document.querySelectorAll(".nav-item[data-page]");

navItems.forEach(function (item) {
    item.addEventListener("click", function (event) {
        event.preventDefault();
        const page = item.getAttribute("data-page");

        if (page === "Dashboard") {
            window.location.href = "admin_dash.html";
        } else if (page === "Documents") {
            window.location.href = "document.html";
        } else if (page === "User Management") {
            if (window.openUserManagementModal) window.openUserManagementModal();
        } else if (page === "Department & Class") {
            if (window.openDepartmentAccessModal) window.openDepartmentAccessModal();
        } else if (page === "Timetable") {
            if (window.openTimetableModal) window.openTimetableModal();
        } else if (page === "Syllabus") {
            window.location.href = "syllabus.html";
        } else if (page === "AI Query History") {
            if (window.openAskAIModal) window.openAskAIModal();
        } else if (page === "Settings") {
            window.location.href = "profile.html";
        }
    });
});


// =========================================================
// QUICK ACTIONS
// =========================================================

const actionCards = document.querySelectorAll(".action-card");

actionCards.forEach(function (card) {
    card.addEventListener("click", function () {
        const action = card.getAttribute("data-action");

        if (action === "upload") {
            window.location.href = "upload_doc.html";
        } else if (action === "users") {
            window.location.href = "user_management.html";
        } else if (action === "access") {
            window.location.href = "dept_access.html";
        } else if (action === "logs") {
            window.location.href = "system_logs.html";
        }
    });
});


// =========================================================
// SEARCH
// =========================================================

if (searchInput) {
    searchInput.addEventListener("input", function () {
        const value = searchInput.value.toLowerCase().trim();
        if (value.length > 0) {
            showToast(`Searching for "${value}"`);
        }
    });
}


// =========================================================
// LOGOUT
// =========================================================

function logout() {
    const confirmation = confirm("Are you sure you want to logout?");

    if (confirmation) {
        showToast("Logging out...");
        localStorage.removeItem("documind_user_role");
        setTimeout(() => {
            window.location.href = "login.html";
        }, 600);
    }
}


if (logoutBtn) {
    logoutBtn.addEventListener("click", function (event) {
        event.preventDefault();
        logout();
    });
}

if (dropdownLogout) {
    dropdownLogout.addEventListener("click", function (event) {
        event.preventDefault();
        logout();
    });
}


// =========================================================
// FETCH REAL DASHBOARD STATS FROM POSTGRESQL DATABASE
// =========================================================
async function loadRealDashboardStats() {
    try {
        let stats = null;
        if (window.DocuMindAPI && window.DocuMindAPI.getStats) {
            stats = await window.DocuMindAPI.getStats("ADMIN");
        } else {
            const res = await fetch("http://localhost:8000/api/stats?role=ADMIN");
            if (res.ok) stats = await res.json();
        }

        if (stats) {
            const userElem = document.getElementById("statTotalUsers");
            if (userElem) userElem.textContent = `${stats.total_users} Users`;

            const docElem = document.getElementById("statTotalDocs");
            if (docElem) docElem.textContent = `${stats.total_documents} Docs`;

            const deptElem = document.getElementById("statTotalDepts");
            if (deptElem) deptElem.textContent = `${stats.total_departments} Depts`;

            const classElem = document.getElementById("statTotalClasses");
            if (classElem) classElem.textContent = `${stats.total_classes} Classes`;
        }
    } catch(e) {
        console.error("Error loading dashboard stats:", e);
    }
}

async function loadAdminUsersTable() {
    const tbody = document.getElementById("adminUsersTableBody");
    if (!tbody) return;

    try {
        let users = [];
        if (window.DocuMindAPI && window.DocuMindAPI.getUsers) {
            users = await window.DocuMindAPI.getUsers();
        } else {
            const res = await fetch("http://localhost:8000/api/users?current_role=ADMIN");
            if (res.ok) users = await res.json();
        }

        if (!users || users.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; color: #888; padding: 24px;">
                        No users registered under this admin account yet.
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = users.map(u => {
            let roleBadgeStyle = "background:#e0f2fe; color:#0284c7;";
            if (u.role === "FACULTY" || u.role === "HOD") roleBadgeStyle = "background:#f3e8ff; color:#7e22ce;";
            if (u.role === "ADMIN") roleBadgeStyle = "background:#ffedd5; color:#c2410c;";

            return `
                <tr style="border-bottom:1px solid #f1f5f9;">
                    <td style="padding:14px 18px; font-weight:700; color:#0f172a;">${escapeHtml(u.sis_id)}</td>
                    <td style="padding:14px 18px;">
                        <strong style="color:#0f172a;">${escapeHtml(u.full_name)}</strong><br>
                        <small style="color:#64748b;">${escapeHtml(u.email || '')}</small>
                    </td>
                    <td style="padding:14px 18px;">
                        <span style="${roleBadgeStyle} font-size:11px; font-weight:700; padding:4px 10px; border-radius:12px; display:inline-block;">${u.role}</span>
                    </td>
                    <td style="padding:14px 18px; color:#475569;">${escapeHtml(u.department || 'All Depts')}</td>
                    <td style="padding:14px 18px;">
                        <span style="background:#dcfce7; color:#15803d; font-size:11px; font-weight:700; padding:4px 10px; border-radius:12px; display:inline-block;">Active</span>
                    </td>
                </tr>
            `;
        }).join("");
    } catch (e) {
        console.error("Error loading users table on admin dashboard:", e);
    }
}

function escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

document.addEventListener("DOMContentLoaded", () => {
    loadRealDashboardStats();
    loadAdminUsersTable();
});