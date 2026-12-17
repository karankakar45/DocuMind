/* =========================================================
   DOCUMIND - ROLE-ISOLATED SIDEBAR NAVIGATION ENGINE
   ========================================================= */

(function () {
    document.addEventListener("DOMContentLoaded", function () {
        initRoleSidebar();
    });

    function initRoleSidebar() {
        const navContainer = document.querySelector(".sidebar-nav");
        const logoText = document.querySelector(".logo-text p");
        const role = localStorage.getItem("documind_user_role") || "student";
        const currentPath = window.location.pathname.toLowerCase();

        if (!navContainer) return;

        let navHTML = "";

        if (role === "superadmin") {
            if (logoText) logoText.textContent = "Superadmin Console";
            navHTML = `
                <a href="superadmin_dash.html" class="nav-item ${isActive('superadmin_dash.html', currentPath)}">
                    <i class="fa-solid fa-shield-halved"></i> <span>Super Console</span>
                </a>
                <a href="user_management.html" class="nav-item ${isActive('user_management.html', currentPath)}">
                    <i class="fa-solid fa-user-gear"></i> <span>Manage Admins</span>
                </a>
                <a href="document.html" class="nav-item ${isActive('document.html', currentPath)}">
                    <i class="fa-regular fa-file-lines"></i> <span>All Documents</span>
                </a>
                <a href="system_logs.html" class="nav-item ${isActive('system_logs.html', currentPath)}">
                    <i class="fa-solid fa-list-check"></i> <span>System Audit Logs</span>
                </a>
                <a href="profile.html" class="nav-item ${isActive('profile.html', currentPath)}">
                    <i class="fa-solid fa-gear"></i> <span>Global Settings</span>
                </a>
            `;
        } else if (role === "admin") {
            if (logoText) logoText.textContent = "Admin Management Portal";
            navHTML = `
                <a href="admin_dash.html" class="nav-item ${isActive('admin_dash.html', currentPath)}">
                    <i class="fa-solid fa-house"></i> <span>Dashboard</span>
                </a>
                <a href="document.html" class="nav-item ${isActive('document.html', currentPath)}">
                    <i class="fa-regular fa-file-lines"></i> <span>Documents</span>
                </a>
                <a href="upload_doc.html" class="nav-item ${isActive('upload_doc.html', currentPath)}">
                    <i class="fa-solid fa-cloud-arrow-up"></i> <span>Upload Document</span>
                </a>
                <a href="user_management.html" class="nav-item ${isActive('user_management.html', currentPath)}">
                    <i class="fa-regular fa-user"></i> <span>User Management</span>
                </a>
                <a href="dept_access.html" class="nav-item ${isActive('dept_access.html', currentPath)}">
                    <i class="fa-solid fa-users"></i> <span>Department & Class Access</span>
                </a>
                <a href="system_logs.html" class="nav-item ${isActive('system_logs.html', currentPath)}">
                    <i class="fa-solid fa-list-check"></i> <span>Activity Logs</span>
                </a>
                <a href="profile.html" class="nav-item ${isActive('profile.html', currentPath)}">
                    <i class="fa-solid fa-gear"></i> <span>Settings</span>
                </a>
            `;
        } else if (role === "faculty" || role === "hod") {
            if (logoText) logoText.textContent = "Faculty & HOD Portal";
            navHTML = `
                <a href="faculty_dash.html" class="nav-item ${isActive('faculty_dash.html', currentPath)}">
                    <i class="fa-solid fa-house"></i> <span>Dashboard</span>
                </a>
                <a href="document.html" class="nav-item ${isActive('document.html', currentPath)}">
                    <i class="fa-regular fa-file-lines"></i> <span>Department Docs</span>
                </a>
                <a href="ask_ai.html" class="nav-item ${isActive('ask_ai.html', currentPath)}">
                    <i class="fa-solid fa-wand-magic-sparkles"></i> <span>Ask AI</span>
                </a>
                <a href="user_management.html" class="nav-item ${isActive('user_management.html', currentPath)}">
                    <i class="fa-solid fa-graduation-cap"></i> <span>Dept Students</span>
                </a>
                <a href="syllabus.html" class="nav-item ${isActive('syllabus.html', currentPath)}">
                    <i class="fa-solid fa-book-open"></i> <span>Syllabus</span>
                </a>
                <a href="profile.html" class="nav-item ${isActive('profile.html', currentPath)}">
                    <i class="fa-regular fa-user"></i> <span>Profile</span>
                </a>
            `;
        } else {
            // Student role default
            if (logoText) logoText.textContent = "Your Documents, Smarter";
            navHTML = `
                <a href="student_dash.html" class="nav-item ${isActive('student_dash.html', currentPath)}">
                    <i class="fa-solid fa-house"></i> <span>Dashboard</span>
                </a>
                <a href="document.html" class="nav-item ${isActive('document.html', currentPath)}">
                    <i class="fa-regular fa-file-lines"></i> <span>My Documents</span>
                </a>
                <a href="ask_ai.html" class="nav-item ${isActive('ask_ai.html', currentPath)}">
                    <i class="fa-solid fa-wand-magic-sparkles"></i> <span>Ask AI</span>
                </a>
                <a href="timetable.html" class="nav-item ${isActive('timetable.html', currentPath)}">
                    <i class="fa-regular fa-calendar"></i> <span>Timetable</span>
                </a>
                <a href="syllabus.html" class="nav-item ${isActive('syllabus.html', currentPath)}">
                    <i class="fa-solid fa-book-open"></i> <span>Syllabus</span>
                </a>
                <a href="profile.html" class="nav-item ${isActive('profile.html', currentPath)}">
                    <i class="fa-regular fa-user"></i> <span>Profile</span>
                </a>
            `;
        }

        navContainer.innerHTML = navHTML;

        // Hide Upload controls for Student role across all pages
        if (!role || role.toLowerCase() === "student") {
            const uploadBtn = document.getElementById("uploadButton");
            if (uploadBtn) {
                uploadBtn.style.setProperty("display", "none", "important");
            }
        }

        // Attach Logout Listener
        const logoutButtons = document.querySelectorAll("#logoutBtn, #dropdownLogout, .logout");
        logoutButtons.forEach(btn => {
            btn.addEventListener("click", function (e) {
                e.preventDefault();
                if (confirm("Are you sure you want to logout?")) {
                    localStorage.removeItem("documind_user_role");
                    localStorage.removeItem("documind_user_name");
                    localStorage.removeItem("documind_sis_id");
                    localStorage.removeItem("documind_user_email");
                    localStorage.removeItem("documind_auth_token");
                    window.location.href = "login.html";
                }
            });
        });

        // Dynamic Profile Synchronization Across All Pages
        updateUserProfileOnPage();
    }

    function updateUserProfileOnPage() {
        const userName = localStorage.getItem("documind_user_name") || "";
        const sisId = localStorage.getItem("documind_sis_id") || "";
        const userEmail = localStorage.getItem("documind_user_email") || "";
        const userRole = (localStorage.getItem("documind_user_role") || "").toUpperCase();

        const initials = userName ? getInitials(userName) : "";
        const firstName = userName ? userName.split(" ")[0] : "";

        // 1. Update Avatars
        const avatarElements = document.querySelectorAll(".profile-avatar, .dropdown-avatar, .profile-avatar-large");
        avatarElements.forEach(el => {
            el.textContent = initials;
        });

        // 2. Update Topbar Profile Name & Info
        const profileInfoStrong = document.querySelectorAll(".profile-info strong, .dropdown-header strong");
        profileInfoStrong.forEach(el => {
            el.textContent = userName;
        });

        const profileInfoSpan = document.querySelectorAll(".profile-info span, .dropdown-header span");
        profileInfoSpan.forEach(el => {
            el.textContent = userRole && sisId ? `${userRole} · ${sisId}` : (userRole || sisId);
        });

        // 3. Update Welcome Section
        const welcomeHeading = document.querySelector(".welcome-section h1");
        if (welcomeHeading) {
            welcomeHeading.textContent = firstName ? `Welcome, ${firstName}!` : "Welcome!";
        }

        // 4. Update SIS ID Card if present
        const sisCardStrong = document.querySelectorAll(".info-card strong");
        sisCardStrong.forEach(el => {
            if (el.previousElementSibling && el.previousElementSibling.textContent.includes("SIS ID")) {
                el.textContent = sisId;
            }
        });

        // 5. Update Profile Page Summary & Details if on profile.html
        const profileSummaryH2 = document.querySelector(".profile-summary h2");
        if (profileSummaryH2) {
            profileSummaryH2.textContent = userName;
        }

        const profileSummaryP = document.querySelector(".profile-summary p");
        if (profileSummaryP) {
            profileSummaryP.textContent = userRole || sisId ? `${userRole} ${sisId ? '(' + sisId + ')' : ''}` : "";
        }

        const profileRightName = document.getElementById("profileRightName");
        if (profileRightName) {
            profileRightName.textContent = firstName || userName;
        }

        const academicIdEl = document.getElementById("academicId");
        if (academicIdEl) {
            academicIdEl.textContent = sisId;
        }

        const nameInputModal = document.getElementById("nameInput");
        if (nameInputModal && userName) {
            nameInputModal.value = userName;
        }

        const emailInputModal = document.getElementById("emailInput");
        if (emailInputModal && userEmail) {
            emailInputModal.value = userEmail;
        }

        // Update Personal Details grid items on profile.html
        const detailItems = document.querySelectorAll(".detail-item");
        detailItems.forEach(item => {
            const label = item.querySelector(".detail-label");
            const valueEl = item.querySelector("strong");
            if (label && valueEl) {
                const lText = label.textContent.toLowerCase();
                if (lText.includes("full name")) {
                    valueEl.textContent = userName;
                } else if (lText.includes("sis id") || lText.includes("student id") || lText.includes("employee id")) {
                    valueEl.textContent = sisId;
                } else if (lText.includes("email") || lText.includes("contact")) {
                    valueEl.textContent = userEmail;
                } else if (lText.includes("role")) {
                    valueEl.textContent = userRole;
                } else if (lText.includes("dob") || lText.includes("phone")) {
                    valueEl.textContent = "";
                }
            }
        });
    }

    function getInitials(name) {
        if (!name) return "US";
        const parts = name.trim().split(" ").filter(Boolean);
        if (parts.length >= 2) {
            return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
        }
        return name.substring(0, 2).toUpperCase();
    }

    function isActive(pageName, currentPath) {
        return currentPath.includes(pageName.toLowerCase()) ? "active" : "";
    }
})();
