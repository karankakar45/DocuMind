/* =========================================================
   DOCUMIND - SYLLABUS PAGE
   ========================================================= */


/* ================= ELEMENTS ================= */

const departmentSelect =
    document.getElementById("departmentSelect");

const classSelect =
    document.getElementById("classSelect");

const downloadAll =
    document.getElementById("downloadAll");

const downloadButtons =
    document.querySelectorAll(
        ".download-button"
    );

const navItems =
    document.querySelectorAll(
        ".nav-item"
    );


/* =========================================================
   DOWNLOAD INDIVIDUAL SYLLABUS
   ========================================================= */

downloadButtons.forEach(function (button) {

    button.addEventListener(
        "click",
        function () {

            const subject =
                button.dataset.subject;

            /*
             * Replace this with the actual
             * PDF path when backend/files
             * are connected.
             */

            alert(
                "Downloading syllabus for " +
                subject
            );

        }
    );

});


/* =========================================================
   DOWNLOAD ALL
   ========================================================= */

downloadAll.addEventListener(
    "click",
    function () {

        const department =
            departmentSelect.value;

        const selectedClass =
            classSelect.value;

        alert(
            "Downloading all syllabus files\n\n" +
            "Department: " +
            department +
            "\nClass: " +
            selectedClass
        );

    }
);


/* =========================================================
   DEPARTMENT CHANGE
   ========================================================= */

departmentSelect.addEventListener(
    "change",
    function () {

        console.log(
            "Department:",
            departmentSelect.value
        );

        /*
         * Later, you can fetch syllabus
         * data from your backend here.
         */

    }
);


/* =========================================================
   CLASS CHANGE
   ========================================================= */

classSelect.addEventListener(
    "change",
    function () {

        console.log(
            "Class:",
            classSelect.value
        );

    }
);


/* =========================================================
   SIDEBAR NAVIGATION & LOGOUT
   ========================================================= */

navItems.forEach(function (item) {
    item.addEventListener("click", function (event) {
        event.preventDefault();
        const text = item.querySelector("span") ? item.querySelector("span").textContent.trim() : "";

        if (text === "Dashboard") {
            const role = localStorage.getItem("documind_user_role");
            window.location.href = role === "admin" ? "admin_dash.html" : "student_dash.html";
        } else if (text === "Documents") {
            window.location.href = "document.html";
        } else if (text === "Ask AI") {
            if (window.openAskAIModal) window.openAskAIModal();
        } else if (text === "User Management") {
            if (window.openUserManagementModal) window.openUserManagementModal();
        } else if (text === "Department & Class") {
            if (window.openDepartmentAccessModal) window.openDepartmentAccessModal();
        } else if (text === "Timetable") {
            if (window.openTimetableModal) window.openTimetableModal();
        } else if (text === "Syllabus") {
            window.location.href = "syllabus.html";
        } else if (text === "AI Query History") {
            if (window.openAskAIModal) window.openAskAIModal();
        } else if (text === "Settings" || text === "Profile") {
            window.location.href = "profile.html";
        } else if (text === "Logout" || item.classList.contains("logout")) {
            if (confirm("Are you sure you want to logout?")) {
                localStorage.removeItem("documind_user_role");
                window.location.href = "login.html";
            }
        }
    });
});