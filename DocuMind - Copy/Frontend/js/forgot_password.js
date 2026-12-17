// =========================================================
// DOCUMIND - FORGOT PASSWORD & OTP VERIFICATION JS
// =========================================================

let verifiedOtpCode = "";

// Toggle Password Field Visibility
function togglePassVisibility(inputId, btn) {
    const input = document.getElementById(inputId);
    if (!input || !btn) return;
    if (input.type === "password") {
        input.type = "text";
        btn.innerHTML = '<i class="fa-regular fa-eye-slash"></i>';
    } else {
        input.type = "password";
        btn.innerHTML = '<i class="fa-regular fa-eye"></i>';
    }
}

// Show feedback message in alert box
function showAlert(msg, type = "info") {
    const alertBox = document.getElementById("fpAlertBox");
    if (!alertBox) return;

    alertBox.className = `fp-alert ${type}`;
    alertBox.style.display = "block";
    alertBox.innerHTML = msg;
}

// Clear alert box
function clearAlert() {
    const alertBox = document.getElementById("fpAlertBox");
    if (alertBox) {
        alertBox.style.display = "none";
        alertBox.innerHTML = "";
    }
}

// STEP 1: SEND OTP TO REGISTERED EMAIL
async function handleSendOTP() {
    clearAlert();
    const emailInput = document.getElementById("resetEmailInput");
    const sendBtn = document.getElementById("sendOtpBtn");
    const sendText = document.getElementById("sendOtpText");
    const sendSpinner = document.getElementById("sendOtpSpinner");

    if (!emailInput || !emailInput.value.trim()) {
        showAlert("⚠️ Please enter your registered email address or SIS ID!", "error");
        emailInput.focus();
        return;
    }

    const userInput = emailInput.value.trim();

    // Show loading state
    sendBtn.disabled = true;
    sendText.style.display = "none";
    sendSpinner.style.display = "inline-block";

    try {
        const response = await fetch("http://localhost:8000/api/auth/forgot-password", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sis_id_or_email: userInput })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Failed to send OTP code.");
        }

        // Success Feedback
        let alertMessage = `✅ 6-digit OTP code sent to registered email (<strong>${data.email || userInput}</strong>)! Please check your inbox.`;
        showAlert(alertMessage, "success");

        // Enable OTP field
        const otpWrapper = document.querySelector(".otp-wrapper");
        const otpInput = document.getElementById("otpInput");
        if (otpWrapper) otpWrapper.classList.add("active");
        if (otpInput) {
            otpInput.value = "";
            otpInput.focus();
        }

    } catch (err) {
        console.error("Send OTP Error:", err);
        showAlert(`❌ ${err.message}`, "error");
    } finally {
        sendBtn.disabled = false;
        sendText.style.display = "inline";
        sendSpinner.style.display = "none";
    }
}

// STEP 2: VERIFY ENTERED OTP CODE
async function handleVerifyOTP() {
    clearAlert();
    const emailInput = document.getElementById("resetEmailInput");
    const otpInput = document.getElementById("otpInput");
    const verifyBtn = document.getElementById("verifyOtpBtn");
    const verifyText = document.getElementById("verifyOtpText");
    const verifySpinner = document.getElementById("verifyOtpSpinner");

    if (!emailInput || !emailInput.value.trim()) {
        showAlert("⚠️ Please enter your registered email or SIS ID first!", "error");
        return;
    }

    if (!otpInput || !otpInput.value.trim()) {
        showAlert("⚠️ Please enter the 6-digit OTP code received on your email!", "error");
        otpInput.focus();
        return;
    }

    const userInput = emailInput.value.trim();
    const otpValue = otpInput.value.trim();

    // Show loading state
    verifyBtn.disabled = true;
    verifyText.style.display = "none";
    verifySpinner.style.display = "inline-block";

    try {
        const response = await fetch("http://localhost:8000/api/auth/verify-otp", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                sis_id_or_email: userInput,
                otp: otpValue
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Invalid 6-digit OTP code.");
        }

        verifiedOtpCode = otpValue;

        // OTP Verified -> Switch UI to New Password Section
        showAlert("✅ OTP verified successfully! Create your new password below.", "success");

        const subTitle = document.getElementById("fpSubtitleText");
        if (subTitle) subTitle.textContent = "Create a new strong password for your DocuMind account.";

        document.getElementById("otpWorkflowSection").style.display = "none";
        document.getElementById("newPasswordSection").style.display = "block";
        document.getElementById("newPasswordInput").focus();

    } catch (err) {
        console.error("Verify OTP Error:", err);
        showAlert(`❌ ${err.message}`, "error");
    } finally {
        verifyBtn.disabled = false;
        verifyText.style.display = "inline";
        verifySpinner.style.display = "none";
    }
}

// STEP 3: RESET PASSWORD TO NEW PASSWORD
async function handleResetPassword() {
    clearAlert();
    const emailInput = document.getElementById("resetEmailInput");
    const newPassInput = document.getElementById("newPasswordInput");
    const confirmPassInput = document.getElementById("confirmPasswordInput");
    const resetBtn = document.getElementById("resetPasswordBtn");
    const resetText = document.getElementById("resetPassText");
    const resetSpinner = document.getElementById("resetPassSpinner");

    const userInput = emailInput.value.trim();
    const newPass = newPassInput.value.trim();
    const confirmPass = confirmPassInput.value.trim();

    if (!newPass || !confirmPass) {
        showAlert("⚠️ Please fill in both new password fields!", "error");
        return;
    }

    if (newPass !== confirmPass) {
        showAlert("❌ New password and confirmation password do not match!", "error");
        confirmPassInput.focus();
        return;
    }

    if (newPass.length < 4) {
        showAlert("⚠️ Password must be at least 4 characters long.", "error");
        return;
    }

    // Show loading state
    resetBtn.disabled = true;
    resetText.style.display = "none";
    resetSpinner.style.display = "inline-block";

    try {
        const response = await fetch("http://localhost:8000/api/auth/reset-password", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                sis_id_or_email: userInput,
                otp: verifiedOtpCode,
                new_password: newPass
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Failed to reset password.");
        }

        showAlert("✅ Password reset successfully in database! Redirecting to Login...", "success");

        setTimeout(() => {
            window.location.href = "login.html";
        }, 2000);

    } catch (err) {
        console.error("Reset Password Error:", err);
        showAlert(`❌ ${err.message}`, "error");
    } finally {
        resetBtn.disabled = false;
        resetText.style.display = "inline";
        resetSpinner.style.display = "none";
    }
}
