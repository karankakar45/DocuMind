// =========================================================
// FACULTY & HOD DASHBOARD JS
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
        if (!profileDropdown.contains(e.target) && !profileButton.contains(e.target)) {
            profileDropdown.classList.remove("show");
        }
    });
}

// Sidebar Navigation
const navItems = document.querySelectorAll(".nav-item[data-page]");

navItems.forEach((item) => {
    item.addEventListener("click", (e) => {
        e.preventDefault();
        const page = item.getAttribute("data-page");

        if (page === "Dashboard") {
            window.location.href = "faculty_dash.html";
        } else if (page === "Documents") {
            window.location.href = "document.html";
        } else if (page === "Ask AI") {
            if (window.openAskAIModal) window.openAskAIModal();
        } else if (page === "Students") {
            if (window.openUserManagementModal) window.openUserManagementModal();
        } else if (page === "Syllabus") {
            window.location.href = "syllabus.html";
        } else if (page === "Profile") {
            window.location.href = "profile.html";
        }
    });
});

// Quick Cards
const quickCards = document.querySelectorAll(".quick-card");

quickCards.forEach((card) => {
    card.addEventListener("click", () => {
        const action = card.getAttribute("data-action");

        if (action === "documents") {
            window.location.href = "document.html";
        } else if (action === "ai") {
            if (window.openAskAIModal) window.openAskAIModal();
        } else if (action === "upload") {
            window.location.href = "upload_doc.html";
        } else if (action === "syllabus") {
            window.location.href = "syllabus.html";
        }
    });
});

// Logout
function logout() {
    if (confirm("Are you sure you want to logout?")) {
        showToast("Logging out...");
        localStorage.removeItem("documind_user_role");
        setTimeout(() => {
            window.location.href = "login.html";
        }, 600);
    }
}

if (logoutBtn) logoutBtn.addEventListener("click", (e) => { e.preventDefault(); logout(); });
if (dropdownLogout) dropdownLogout.addEventListener("click", (e) => { e.preventDefault(); logout(); });

// Load real documents from PostgreSQL
async function loadFacultyDocuments() {
    const tbody = document.getElementById("documentsBody");
    if (!tbody) return;

    try {
        const docs = await DocuMindAPI.fetchDocuments("FACULTY");
        if (!docs || docs.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; color: #888; padding: 24px;">
                        No department documents found in PostgreSQL database. Upload a document to get started.
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = docs.map(doc => {
            const viewUrl = `http://localhost:8000/api/documents/${doc.id}/view`;
            const downloadUrl = `http://localhost:8000/api/documents/${doc.id}/download`;
            return `
            <tr>
                <td>
                    <div class="document-name">
                        <div class="pdf-icon">PDF</div>
                        <div>
                            <strong>${doc.title}</strong>
                            <span>${doc.file_name}</span>
                        </div>
                    </div>
                </td>
                <td>All Classes</td>
                <td>Faculty</td>
                <td>${doc.upload_date || 'Recent'}</td>
                <td>
                    <a href="${viewUrl}" target="_blank" class="action-btn" title="View Document" style="display: inline-flex; align-items: center; justify-content: center; text-decoration: none; padding: 4px 8px; margin-right: 4px;">
                        <i class="fa-solid fa-eye"></i>
                    </a>
                    <a href="${downloadUrl}" download class="action-btn" title="Download Document" style="display: inline-flex; align-items: center; justify-content: center; text-decoration: none; padding: 4px 8px;">
                        <i class="fa-solid fa-download"></i>
                    </a>
                </td>
            </tr>
        `;
        }).join("");
    } catch(e) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; color: #d9534f; padding: 24px;">
                    Failed to load documents from database backend.
                </td>
            </tr>
        `;
    }
}

document.addEventListener("DOMContentLoaded", loadFacultyDocuments);
