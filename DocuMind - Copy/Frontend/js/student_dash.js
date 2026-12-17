// =========================================================
// ELEMENTS
// =========================================================

const profileButton =
    document.getElementById("profileButton");

const profileDropdown =
    document.getElementById("profileDropdown");

const notificationBtn =
    document.getElementById("notificationBtn");

const notificationPanel =
    document.getElementById("notificationPanel");

const closeNotifications =
    document.getElementById("closeNotifications");

const searchInput =
    document.getElementById("searchInput");

const documentsBody =
    document.getElementById("documentsBody");

const toast =
    document.getElementById("toast");

const toastText =
    document.getElementById("toastText");

const logoutBtn =
    document.getElementById("logoutBtn");

const dropdownLogout =
    document.getElementById("dropdownLogout");


// =========================================================
// TOAST
// =========================================================

function showToast(message) {

    toastText.textContent = message;

    toast.classList.add("show");

    setTimeout(() => {

        toast.classList.remove("show");

    }, 2500);

}


// =========================================================
// PROFILE DROPDOWN
// =========================================================

profileButton.addEventListener("click", (event) => {

    event.stopPropagation();

    profileDropdown.classList.toggle("show");

    notificationPanel.classList.remove("show");

});


// =========================================================
// NOTIFICATION PANEL
// =========================================================

notificationBtn.addEventListener("click", (event) => {

    event.stopPropagation();

    notificationPanel.classList.toggle("show");

    profileDropdown.classList.remove("show");

});


closeNotifications.addEventListener("click", () => {

    notificationPanel.classList.remove("show");

});


// =========================================================
// CLOSE DROPDOWNS WHEN CLICKING OUTSIDE
// =========================================================

document.addEventListener("click", (event) => {

    if (
        !profileDropdown.contains(event.target) &&
        !profileButton.contains(event.target)
    ) {

        profileDropdown.classList.remove("show");

    }


    if (
        !notificationPanel.contains(event.target) &&
        !notificationBtn.contains(event.target)
    ) {

        notificationPanel.classList.remove("show");

    }

});


// =========================================================
// SIDEBAR NAVIGATION
// =========================================================
// SIDEBAR NAVIGATION
// =========================================================

const navItems = document.querySelectorAll(".nav-item[data-page]");

navItems.forEach((item) => {
    item.addEventListener("click", (event) => {
        event.preventDefault();
        const page = item.getAttribute("data-page");

        if (page === "Dashboard") {
            window.location.href = "student_dash.html";
        } else if (page === "Documents") {
            window.location.href = "document.html";
        } else if (page === "Ask AI") {
            if (window.openAskAIModal) window.openAskAIModal();
        } else if (page === "Timetable") {
            if (window.openTimetableModal) window.openTimetableModal();
        } else if (page === "Syllabus") {
            window.location.href = "syllabus.html";
        } else if (page === "Profile") {
            window.location.href = "profile.html";
        }
    });
});


// =========================================================
// QUICK ACCESS
// =========================================================

const quickCards = document.querySelectorAll(".quick-card");

quickCards.forEach((card) => {
    card.addEventListener("click", () => {
        const action = card.getAttribute("data-action");

        if (action === "documents") {
            window.location.href = "document.html";
        } else if (action === "ai") {
            if (window.openAskAIModal) window.openAskAIModal();
        } else if (action === "timetable") {
            if (window.openTimetableModal) window.openTimetableModal();
        } else if (action === "syllabus") {
            window.location.href = "syllabus.html";
        }
    });
});


// =========================================================
// SEARCH DOCUMENTS
// =========================================================

searchInput.addEventListener("input", () => {
    const searchTerm = searchInput.value.toLowerCase().trim();
    const rows = documentsBody.querySelectorAll("tr");

    rows.forEach((row) => {
        const text = row.textContent.toLowerCase();
        if (text.includes(searchTerm)) {
            row.style.display = "";
        } else {
            row.style.display = "none";
        }
    });
});


// =========================================================
// VIEW ALL
// =========================================================

const viewAllBtn = document.getElementById("viewAll");
if (viewAllBtn) {
    viewAllBtn.addEventListener("click", (event) => {
        event.preventDefault();
        window.location.href = "document.html";
    });
}


// =========================================================
// DOCUMENT ACTION BUTTONS
// =========================================================

const actionButtons = document.querySelectorAll(".action-btn");

actionButtons.forEach((button) => {
    button.addEventListener("click", (event) => {
        event.stopPropagation();
        showToast("Document options opened.");
    });
});


// =========================================================
// LOGOUT
// =========================================================

function logout() {
    const confirmLogout = confirm("Are you sure you want to logout?");

    if (confirmLogout) {
        showToast("Logging out...");
        localStorage.removeItem("documind_user_role");
        setTimeout(() => {
            window.location.href = "login.html";
        }, 600);
    }
}


if (logoutBtn) {
    logoutBtn.addEventListener("click", (event) => {
        event.preventDefault();
        logout();
    });
}

if (dropdownLogout) {
    dropdownLogout.addEventListener("click", (event) => {
        event.preventDefault();
        logout();
    });
}

// =========================================================
// FETCH REAL DOCUMENTS FROM POSTGRESQL DATABASE
// =========================================================

async function loadDocumentsFromDatabase() {
    if (!documentsBody) return;
    try {
        let docs = [];
        if (window.DocuMindAPI && window.DocuMindAPI.fetchDocuments) {
            docs = await window.DocuMindAPI.fetchDocuments("STUDENT");
        } else {
            const res = await fetch("http://localhost:8000/api/documents?role=STUDENT");
            if (res.ok) docs = await res.json();
        }

        if (!docs || docs.length === 0) {
            documentsBody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center; color: #888; padding: 24px;">
                        No documents found in PostgreSQL database. Upload a document to get started.
                    </td>
                </tr>
            `;
            return;
        }

        documentsBody.innerHTML = docs.map(doc => {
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
                <td>${doc.department || 'General'}</td>
                <td>All Classes</td>
                <td>${doc.upload_date || 'Recent'}</td>
                <td><span class="pdf-badge">${doc.document_type || 'PDF'}</span></td>
                <td>
                    <a href="${viewUrl}" target="_blank" class="action-btn" title="View PDF" style="display: inline-flex; align-items: center; justify-content: center; text-decoration: none; padding: 4px 8px; margin-right: 4px;">
                        <i class="fa-solid fa-eye"></i>
                    </a>
                    <a href="${downloadUrl}" download class="action-btn" title="Download PDF" style="display: inline-flex; align-items: center; justify-content: center; text-decoration: none; padding: 4px 8px;">
                        <i class="fa-solid fa-download"></i>
                    </a>
                </td>
            </tr>
        `;
        }).join("");
    } catch(e) {
        console.error("Error loading student documents:", e);
        documentsBody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; color: #d9534f; padding: 24px;">
                    Failed to load documents from database backend.
                </td>
            </tr>
        `;
    }
}

document.addEventListener("DOMContentLoaded", loadDocumentsFromDatabase);