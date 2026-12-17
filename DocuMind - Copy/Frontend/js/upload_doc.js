// Restrict Student Access from Upload Page
const currentUserRole = (localStorage.getItem("documind_user_role") || "student").toLowerCase();
if (currentUserRole === "student") {
    alert("Access Denied: Document uploading is restricted to Faculty, HODs, and System Administrators.");
    window.location.href = "student_dash.html";
}

// =========================================================
// ELEMENTS
// =========================================================

const browseBtn =
    document.getElementById("browseBtn");

const fileInput =
    document.getElementById("fileInput");

const dropArea =
    document.getElementById("dropArea");

const selectedFile =
    document.getElementById("selectedFile");

const fileName =
    document.getElementById("fileName");

const fileSize =
    document.getElementById("fileSize");

const removeFile =
    document.getElementById("removeFile");

const uploadForm =
    document.getElementById("uploadForm");

const toast =
    document.getElementById("toast");

const toastText =
    document.getElementById("toastText");

const profileButton =
    document.getElementById("profileButton");

const profileDropdown =
    document.getElementById("profileDropdown");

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
// BROWSE FILE
// =========================================================

browseBtn.addEventListener("click", function(event) {

    event.stopPropagation();

    fileInput.click();

});


// Clicking the drop area also opens file selector

dropArea.addEventListener("click", function(event) {

    if (event.target === browseBtn) {
        return;
    }

    fileInput.click();

});


// =========================================================
// FILE SELECTED
// =========================================================

fileInput.addEventListener("change", function() {

    if (fileInput.files.length > 0) {

        handleFile(fileInput.files[0]);

    }

});


// =========================================================
// HANDLE FILE
// =========================================================

function handleFile(file) {

    // Check PDF

    if (
        file.type !== "application/pdf" &&
        !file.name.toLowerCase().endsWith(".pdf")
    ) {

        showToast("Please select a PDF file.");

        fileInput.value = "";

        return;
    }


    // Check file size

    const maxSize =
        10 * 1024 * 1024;


    if (file.size > maxSize) {

        showToast("File size must be below 10MB.");

        fileInput.value = "";

        return;
    }


    // Display file

    fileName.textContent =
        file.name;

    fileSize.textContent =
        formatFileSize(file.size);

    selectedFile.classList.add("show");

}


// =========================================================
// FORMAT FILE SIZE
// =========================================================

function formatFileSize(bytes) {

    if (bytes === 0) {

        return "0 KB";

    }


    const kb =
        bytes / 1024;


    if (kb < 1024) {

        return kb.toFixed(1) + " KB";

    }


    return (
        kb / 1024
    ).toFixed(2) + " MB";

}


// =========================================================
// DRAG OVER
// =========================================================

dropArea.addEventListener("dragover", function(event) {

    event.preventDefault();

    dropArea.classList.add("dragover");

});


// =========================================================
// DRAG LEAVE
// =========================================================

dropArea.addEventListener("dragleave", function() {

    dropArea.classList.remove("dragover");

});


// =========================================================
// DROP
// =========================================================

dropArea.addEventListener("drop", function(event) {

    event.preventDefault();

    dropArea.classList.remove("dragover");


    const files =
        event.dataTransfer.files;


    if (files.length > 0) {

        const file = files[0];

        handleFile(file);

    }

});


// =========================================================
// REMOVE FILE
// =========================================================

removeFile.addEventListener("click", function() {

    fileInput.value = "";

    selectedFile.classList.remove("show");

});


// Populate Student Select Dropdown from PostgreSQL Database
async function populateStudentDropdown() {
    const studentSelect = document.getElementById("studentSelect");
    if (!studentSelect) return;
    try {
        let users = [];
        if (window.DocuMindAPI && window.DocuMindAPI.getUsers) {
            users = await window.DocuMindAPI.getUsers();
        } else {
            const res = await fetch("http://localhost:8000/api/users");
            if (res.ok) users = await res.json();
        }

        const students = users.filter(u => u.role && u.role.toUpperCase() === "STUDENT");
        if (students.length > 0) {
            students.forEach(s => {
                const opt = document.createElement("option");
                opt.value = s.id;
                opt.textContent = `${s.full_name} (${s.sis_id})`;
                studentSelect.appendChild(opt);
            });
        }
    } catch(e) {
        console.error("Could not load student dropdown:", e);
    }
}

document.addEventListener("DOMContentLoaded", populateStudentDropdown);

// =========================================================
// FORM SUBMISSION
// =========================================================

uploadForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    if (fileInput.files.length === 0) {
        showToast("Please select a PDF document.");
        return;
    }

    const title = document.getElementById("documentTitle").value.trim();
    const department = document.getElementById("department").value;
    const accessType = document.getElementById("accessType") ? document.getElementById("accessType").value : "all";
    const studentSelect = document.getElementById("studentSelect");
    const studentId = studentSelect ? studentSelect.value : null;

    if (!title) {
        showToast("Please enter document title.");
        return;
    }

    if (!department) {
        showToast("Please select a department.");
        return;
    }

    showToast("Uploading document to PostgreSQL database...");

    try {
        const file = fileInput.files[0];
        const res = await DocuMindAPI.uploadDocument(file, title, department, accessType, studentId);
        
        showToast(`Document "${title}" uploaded and stored in PostgreSQL!`);

        setTimeout(() => {
            uploadForm.reset();
            fileInput.value = "";
            selectedFile.classList.remove("show");
            window.location.href = "document.html";
        }, 1200);
    } catch(err) {
        showToast(err.message || "Failed to upload document to PostgreSQL.");
    }
});


// =========================================================
// PROFILE DROPDOWN
// =========================================================

profileButton.addEventListener("click", function(event) {

    event.stopPropagation();

    profileDropdown.classList.toggle("show");

});


document.addEventListener("click", function(event) {

    if (
        !profileDropdown.contains(event.target) &&
        !profileButton.contains(event.target)
    ) {

        profileDropdown.classList.remove("show");

    }

});


// =========================================================
// SIDEBAR NAVIGATION & LOGOUT
// =========================================================

const navItems = document.querySelectorAll(".nav-item");

navItems.forEach(function (item) {
    item.addEventListener("click", function (event) {
        const text = item.querySelector("span") ? item.querySelector("span").textContent.trim() : "";

        if (text === "Dashboard") {
            event.preventDefault();
            const role = localStorage.getItem("documind_user_role");
            window.location.href = role === "admin" ? "admin_dash.html" : "student_dash.html";
        } else if (text === "Documents") {
            event.preventDefault();
            window.location.href = "document.html";
        } else if (text === "User Management") {
            event.preventDefault();
            if (window.openUserManagementModal) window.openUserManagementModal();
        } else if (text === "Department & Class") {
            event.preventDefault();
            if (window.openDepartmentAccessModal) window.openDepartmentAccessModal();
        } else if (text === "Timetable") {
            event.preventDefault();
            if (window.openTimetableModal) window.openTimetableModal();
        } else if (text === "Syllabus") {
            event.preventDefault();
            window.location.href = "syllabus.html";
        } else if (text === "AI Query History") {
            event.preventDefault();
            if (window.openAskAIModal) window.openAskAIModal();
        } else if (text === "Settings" || text === "Profile") {
            event.preventDefault();
            window.location.href = "profile.html";
        }
    });
});


function logout(event) {
    if (event) {
        event.preventDefault();
    }

    const confirmLogout = confirm("Are you sure you want to logout?");

    if (confirmLogout) {
        localStorage.removeItem("documind_user_role");
        window.location.href = "login.html";
    }
}


if (logoutBtn) {
    logoutBtn.addEventListener("click", logout);
}

if (dropdownLogout) {
    dropdownLogout.addEventListener("click", logout);
}