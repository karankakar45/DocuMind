/* =========================================================
   DOCUMIND - PROFILE / SETTINGS
   ========================================================= */


/* =========================================================
   ELEMENTS
   ========================================================= */

const editProfileBtn =
    document.getElementById("editProfileBtn");

const editModal =
    document.getElementById("editModal");

const closeModal =
    document.getElementById("closeModal");

const cancelModal =
    document.getElementById("cancelModal");

const saveProfile =
    document.getElementById("saveProfile");

const nameInput =
    document.getElementById("nameInput");

const profileName =
    document.querySelector(".profile-summary h2");

const profileSummary =
    document.querySelector(".profile-summary p");

const changePasswordBtn =
    document.getElementById("changePasswordBtn");

const privacyBtn =
    document.getElementById("privacyBtn");

const apiBtn =
    document.getElementById("apiBtn");

const transcriptLink =
    document.getElementById("transcriptLink");

const toggles =
    document.querySelectorAll(".toggle");

const navItems =
    document.querySelectorAll(".nav-item");


/* =========================================================
   OPEN EDIT PROFILE MODAL
   ========================================================= */

editProfileBtn.addEventListener(
    "click",
    function () {

        editModal.classList.add("show");

        nameInput.focus();

    }
);


/* =========================================================
   CLOSE MODAL
   ========================================================= */

function closeEditModal() {

    editModal.classList.remove("show");

}


closeModal.addEventListener(
    "click",
    closeEditModal
);


cancelModal.addEventListener(
    "click",
    closeEditModal
);


/* =========================================================
   CLOSE MODAL WHEN CLICKING OUTSIDE
   ========================================================= */

editModal.addEventListener(
    "click",
    function (event) {

        if (
            event.target === editModal
        ) {

            closeEditModal();

        }

    }
);


/* =========================================================
   SAVE PROFILE
   ========================================================= */

saveProfile.addEventListener(
    "click",
    function () {

        const newName =
            nameInput.value.trim();

        if (newName === "") {

            alert(
                "Please enter your name."
            );

            return;

        }


        /*
         * Update name on the page.
         */

        profileName.textContent =
            newName;


        /*
         * Update avatar initials.
         */

        const initials =
            getInitials(newName);


        document.querySelector(
            ".profile-avatar-large"
        ).textContent = initials;


        /*
         * Close modal.
         */

        closeEditModal();


        alert(
            "Profile updated successfully."
        );

    }
);


/* =========================================================
   GET INITIALS
   ========================================================= */

function getInitials(name) {

    const words =
        name.split(" ");

    if (words.length >= 2) {

        return (
            words[0].charAt(0) +
            words[words.length - 1].charAt(0)
        ).toUpperCase();

    }

    return name
        .substring(0, 2)
        .toUpperCase();

}


/* =========================================================
   TOGGLE SETTINGS
   ========================================================= */

toggles.forEach(
    function (toggle) {

        toggle.addEventListener(
            "click",
            function () {

                toggle.classList.toggle(
                    "active"
                );


                const setting =
                    toggle.dataset.setting;


                const status =
                    toggle.classList.contains(
                        "active"
                    )
                    ? "enabled"
                    : "disabled";


                console.log(
                    setting +
                    " is " +
                    status
                );

            }
        );

    }
);


/* =========================================================
   CHANGE PASSWORD
   ========================================================= */

changePasswordBtn.addEventListener(
    "click",
    function () {

        alert(
            "Password change option selected."
        );

    }
);


/* =========================================================
   PRIVACY SETTINGS
   ========================================================= */

privacyBtn.addEventListener(
    "click",
    function () {

        alert(
            "Privacy settings will open here."
        );

    }
);


/* =========================================================
   API ACCESS
   ========================================================= */

apiBtn.addEventListener(
    "click",
    function () {

        alert(
            "API Access settings will open here."
        );

    }
);


/* =========================================================
   TRANSCRIPT
   ========================================================= */

transcriptLink.addEventListener(
    "click",
    function (event) {

        event.preventDefault();

        alert(
            "Transcript view will open here."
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