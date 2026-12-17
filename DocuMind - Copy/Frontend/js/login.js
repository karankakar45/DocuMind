// ==========================================
// GET ELEMENTS
// ==========================================

const emailInput = document.getElementById("email");

const passwordInput =
    document.getElementById("password");

const emailError =
    document.getElementById("emailError");

const passwordError =
    document.getElementById("passwordError");

const loginButton =
    document.getElementById("loginButton");

const loginText =
    document.getElementById("loginText");

const togglePassword =
    document.getElementById("togglePassword");

const googleButtonContainer =
    document.getElementById("googleButtonContainer");

const forgotPassword =
    document.getElementById("forgotPassword");

const contactAdmin =
    document.getElementById("contactAdmin");

const contactAdminBottom =
    document.getElementById("contactAdminBottom");

const toast =
    document.getElementById("toast");

const toastMessage =
    document.getElementById("toastMessage");


// ==========================================
// SHOW TOAST
// ==========================================

function showToast(message) {

    toastMessage.textContent = message;

    toast.classList.add("show");


    setTimeout(() => {

        toast.classList.remove("show");

    }, 3000);

}


// ==========================================
// PASSWORD SHOW / HIDE
// ==========================================

togglePassword.addEventListener("click", () => {

    if (passwordInput.type === "password") {

        passwordInput.type = "text";

        togglePassword.innerHTML =
            '<i class="fa-regular fa-eye-slash"></i>';

        togglePassword.setAttribute(
            "aria-label",
            "Hide password"
        );

    }

    else {

        passwordInput.type = "password";

        togglePassword.innerHTML =
            '<i class="fa-regular fa-eye"></i>';

        togglePassword.setAttribute(
            "aria-label",
            "Show password"
        );

    }

});


// ==========================================
// VALIDATE EMAIL
// ==========================================

function validateEmail() {

    const value =
        emailInput.value.trim();


    if (value === "") {

        emailError.textContent =
            "Please enter your SIS ID or email.";

        return false;

    }


    emailError.textContent = "";

    return true;

}


// ==========================================
// VALIDATE PASSWORD
// ==========================================

function validatePassword() {
    const value = passwordInput.value.trim();

    if (value === "") {
        passwordError.textContent = "Please enter your password.";
        return false;
    }

    if (value.length < 6) {
        passwordError.textContent = "Password must contain at least 6 characters.";
        return false;
    }

    passwordError.textContent = "";
    return true;
}


// ==========================================
// ROLE SELECTION LOGIC
// ==========================================

let currentRole = "student";
const roleBtns = document.querySelectorAll(".role-btn");

roleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
        roleBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        currentRole = btn.getAttribute("data-role");
    });
});


// ==========================================
// LOGIN
// ==========================================

loginButton.addEventListener("click", async () => {

    const validEmail = validateEmail();
    const validPassword = validatePassword();

    if (!validEmail || !validPassword) {
        return;
    }

    const sisId = emailInput.value.trim();
    const password = passwordInput.value.trim();

    // Loading state
    loginButton.classList.add("loading");
    loginText.textContent = "Signing in...";

    try {
        const userData = await DocuMindAPI.login(sisId, password);
        
        loginButton.classList.remove("loading");
        loginText.textContent = "Login";

        // Save real user details from PostgreSQL database
        const userRole = (userData.role || currentRole).toLowerCase();
        localStorage.setItem("documind_user_role", userRole);
        localStorage.setItem("documind_user_email", userData.email || sisId);
        localStorage.setItem("documind_user_name", userData.full_name || "User");
        localStorage.setItem("documind_sis_id", userData.sis_id || sisId);
        localStorage.setItem("documind_auth_token", userData.token || "");

        showToast(`Login successful! Welcome, ${userData.full_name || sisId}. Redirecting...`);

        setTimeout(() => {
            if (userRole === "superadmin") {
                window.location.href = "superadmin_dash.html";
            } else if (userRole === "admin") {
                window.location.href = "admin_dash.html";
            } else if (userRole === "faculty" || userRole === "hod") {
                window.location.href = "faculty_dash.html";
            } else {
                window.location.href = "student_dash.html";
            }
        }, 800);

    } catch (error) {
        loginButton.classList.remove("loading");
        loginText.textContent = "Login";
        showToast(error.message || "Failed to connect to database backend.");
    }
});


// ==========================================
// ENTER KEY
// ==========================================

passwordInput.addEventListener(
    "keydown",
    (event) => {

        if (event.key === "Enter") {

            loginButton.click();

        }

    }
);


// ==========================================
// FORGOT PASSWORD
// ==========================================

if (forgotPassword) {
    forgotPassword.addEventListener("click", (event) => {
        event.preventDefault();
        window.location.href = "forgot_password.html";
    });
}


// ==========================================
// GOOGLE OAUTH LOGIN INTEGRATION
// ==========================================

function waitForGoogleIdentityServices() {
    if (window.google && window.google.accounts && window.google.accounts.id) {
        return Promise.resolve();
    }

    const sdkScript = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (!sdkScript) {
        return Promise.reject(new Error("Google Sign-In SDK is missing from the page."));
    }

    return new Promise((resolve, reject) => {
        sdkScript.addEventListener("load", () => {
            if (window.google && window.google.accounts && window.google.accounts.id) {
                resolve();
            } else {
                reject(new Error("Google Sign-In SDK did not initialize."));
            }
        }, { once: true });
        sdkScript.addEventListener("error", () => {
            reject(new Error("Could not load Google Sign-In. Check your internet connection."));
        }, { once: true });
    });
}

async function handleGoogleCredentialResponse(response) {
    if (!response || !response.credential) {
        showToast("Google did not return a sign-in credential.");
        return;
    }

    try {
        const userData = await window.DocuMindAPI.googleLogin(response.credential);
        const userRole = (userData.role || "student").toLowerCase();
        localStorage.setItem("documind_user_role", userRole);
        localStorage.setItem("documind_user_email", userData.email || "");
        localStorage.setItem("documind_user_name", userData.full_name || "User");
        localStorage.setItem("documind_sis_id", userData.sis_id || "");
        localStorage.setItem("documind_auth_token", userData.token || "");

        showToast(`Google Login Successful! Welcome, ${userData.full_name}.`);
        setTimeout(() => {
            if (userRole === "superadmin") window.location.href = "superadmin_dash.html";
            else if (userRole === "admin") window.location.href = "admin_dash.html";
            else if (userRole === "faculty" || userRole === "hod") window.location.href = "faculty_dash.html";
            else window.location.href = "student_dash.html";
        }, 800);
    } catch (error) {
        showToast(`Google Authentication Error: ${error.message}`);
    }
}

async function initializeGoogleSignIn() {
    if (!googleButtonContainer) return;

    try {
        const [config] = await Promise.all([
            window.DocuMindAPI.getConfig(),
            waitForGoogleIdentityServices()
        ]);
        if (!config.google_client_id) {
            throw new Error("Google Client ID is not configured on the backend.");
        }

        window.google.accounts.id.initialize({
            client_id: config.google_client_id,
            callback: handleGoogleCredentialResponse
        });
        googleButtonContainer.replaceChildren();
        window.google.accounts.id.renderButton(googleButtonContainer, {
            type: "standard",
            theme: "outline",
            size: "large",
            text: "continue_with",
            shape: "rectangular",
            width: Math.min(400, Math.max(120, Math.floor(googleButtonContainer.clientWidth)))
        });
    } catch (error) {
        googleButtonContainer.classList.add("google-button-error");
        googleButtonContainer.textContent = `Google Sign-In unavailable: ${error.message}`;
        showToast(error.message);
    }
}

initializeGoogleSignIn();


// ==========================================
// CONTACT ADMIN
// ==========================================

contactAdmin.addEventListener(
    "click",
    (event) => {

        event.preventDefault();

        showToast(
            "Please contact your college administrator."
        );

    }
);


contactAdminBottom.addEventListener(
    "click",
    (event) => {

        event.preventDefault();

        showToast(
            "Please contact your college administrator."
        );

    }
);


// ==========================================
// CLEAR EMAIL ERROR
// ==========================================

emailInput.addEventListener(
    "input",
    () => {

        emailError.textContent = "";

    }
);


// ==========================================
// CLEAR PASSWORD ERROR
// ==========================================

passwordInput.addEventListener(
    "input",
    () => {

        passwordError.textContent = "";

    }
);