// =========================================================
// SUPERADMIN DASHBOARD JS - CONNECTED TO POSTGRESQL API
// =========================================================

const profileButton = document.getElementById("profileButton");
const profileDropdown = document.getElementById("profileDropdown");
const toast = document.getElementById("toast");
const toastText = document.getElementById("toastText");
const logoutBtn = document.getElementById("logoutBtn");
const dropdownLogout = document.getElementById("dropdownLogout");

function showToast(message) {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.classList.add("show");
    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

// Profile Dropdown
if (profileButton && profileDropdown) {
    profileButton.addEventListener("click", (e) => {
        e.stopPropagation();
        profileDropdown.classList.toggle("show");
    });

    document.addEventListener("click", (e) => {
        if (profileDropdown && !profileDropdown.contains(e.target) && !profileButton.contains(e.target)) {
            profileDropdown.classList.remove("show");
        }
    });
}

// Load Real Superadmin Stats from PostgreSQL Database
async function loadSuperadminStats() {
    try {
        let stats = null;
        if (window.DocuMindAPI && window.DocuMindAPI.getStats) {
            stats = await window.DocuMindAPI.getStats("SUPERADMIN");
        } else {
            const res = await fetch("http://localhost:8000/api/stats?role=SUPERADMIN");
            if (res.ok) stats = await res.json();
        }

        if (stats) {
            const adminElem = document.getElementById("statAdminsCount") || document.getElementById("statUsersCount");
            if (adminElem) adminElem.textContent = `${stats.total_admins !== undefined ? stats.total_admins : stats.total_users} Admins`;

            const docElem = document.getElementById("statDocsCount");
            if (docElem) docElem.textContent = `${stats.total_documents} Files`;
        }
    } catch (e) {
        console.error("Error loading superadmin stats:", e);
    }
}

// Logout
function logout() {
    if (confirm("Are you sure you want to logout?")) {
        showToast("Logging out...");
        localStorage.removeItem("documind_user_role");
        localStorage.removeItem("documind_sis_id");
        setTimeout(() => {
            window.location.href = "login.html";
        }, 600);
    }
}

if (logoutBtn) logoutBtn.addEventListener("click", (e) => { e.preventDefault(); logout(); });
if (dropdownLogout) dropdownLogout.addEventListener("click", (e) => { e.preventDefault(); logout(); });

document.addEventListener("DOMContentLoaded", loadSuperadminStats);
