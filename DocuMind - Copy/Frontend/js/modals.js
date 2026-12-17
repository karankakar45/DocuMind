/* =========================================================
   DOCUMIND - INTERACTIVE FEATURE MODALS & NAVIGATION JS
   ========================================================= */

(function () {
    // Inject Modals CSS automatically if not present
    if (!document.querySelector('link[href*="modals.css"]')) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "../css/modals.css";
        document.head.appendChild(link);
    }

    // Modal Containers Container
    let modalWrapper = document.getElementById("dmModalWrapper");
    if (!modalWrapper) {
        modalWrapper = document.createElement("div");
        modalWrapper.id = "dmModalWrapper";
        document.body.appendChild(modalWrapper);
    }

    // Helper: Close modal
    window.closeModal = function (modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove("show");
            setTimeout(() => modal.remove(), 300);
        }
    };

    // 1. DEDICATED PAGE REDIRECTION
    window.openAskAIModal = function () {
        window.location.href = "ask_ai.html";
    };

    window.sendAiChip = function (text) {
        const input = document.getElementById("aiInput");
        if (input) {
            input.value = text;
            window.sendAiMessage();
        }
    };

    window.sendAiMessage = async function () {
        const input = document.getElementById("aiInput");
        const messages = document.getElementById("aiChatMessages");
        if (!input || !input.value.trim() || !messages) return;

        const userText = input.value.trim();
        input.value = "";

        // Add user bubble
        messages.innerHTML += `
        <div class="ai-message user">
            <div class="ai-avatar"><i class="fa-regular fa-user"></i></div>
            <div class="ai-bubble">${escapeHtml(userText)}</div>
        </div>
        `;
        
        const loadingId = "modal_loading_" + Date.now();
        messages.innerHTML += `
        <div class="ai-message" id="${loadingId}">
            <div class="ai-avatar"><i class="fa-solid fa-brain"></i></div>
            <div class="ai-bubble"><i class="fa-solid fa-circle-notch fa-spin"></i> Searching vector database & AI model...</div>
        </div>
        `;
        messages.scrollTop = messages.scrollHeight;

        try {
            let result = null;
            if (window.DocuMindAPI && window.DocuMindAPI.queryAI) {
                result = await window.DocuMindAPI.queryAI(userText);
            } else {
                const role = (localStorage.getItem("documind_user_role") || "STUDENT").toUpperCase();
                const sisId = localStorage.getItem("documind_sis_id") || "";
                const res = await fetch("http://localhost:8000/api/query", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ question: userText, role: role, sis_id: sisId })
                });
                if (res.ok) result = await res.json();
            }

            const botElem = document.getElementById(loadingId);
            if (botElem) {
                const answer = result ? result.answer : "Unable to load response.";
                const sources = (result && result.sources && result.sources.length > 0) ? result.sources.join(", ") : "Course Documents";
                botElem.querySelector(".ai-bubble").innerHTML = `
                    <div style="white-space: pre-wrap;">${escapeHtml(answer)}</div>
                    <div style="margin-top: 6px; font-size: 11px; color: #4f46e5; font-weight: 600;">
                        <i class="fa-solid fa-quote-left"></i> Source: ${escapeHtml(sources)}
                    </div>
                `;
            }
        } catch(e) {
            const botElem = document.getElementById(loadingId);
            if (botElem) {
                botElem.querySelector(".ai-bubble").textContent = "Failed to connect to backend server.";
            }
        }
        messages.scrollTop = messages.scrollHeight;
    };

    // 2. TIMETABLE MODAL REDIRECTION
    window.openTimetableModal = function () {
        window.location.href = "timetable.html";
    };

    // 3. USER MANAGEMENT MODAL REDIRECTION
    window.openUserManagementModal = function () {
        window.location.href = "user_management.html";
    };

    // 4. ACTIVITY LOGS MODAL REDIRECTION
    window.openActivityLogsModal = function () {
        window.location.href = "system_logs.html";
    };

    // 5. DEPARTMENT ACCESS MODAL REDIRECTION
    window.openDepartmentAccessModal = function () {
        window.location.href = "dept_access.html";
    };

    // 6. FORGOT PASSWORD MODAL
    window.openForgotPasswordModal = function () {
        const modalId = "forgotPassModal";
        if (document.getElementById(modalId)) return;

        const html = `
        <div class="dm-modal-overlay show" id="${modalId}">
            <div class="dm-modal-card" style="max-width: 480px;">
                <div class="dm-modal-header">
                    <div class="dm-modal-title">
                        <i class="fa-solid fa-key" style="color:#0879f9;"></i>
                        <h3>Reset Your Password</h3>
                    </div>
                    <button class="dm-modal-close" onclick="closeModal('${modalId}')">&times;</button>
                </div>
                <div class="dm-modal-body">
                    <p style="font-size:14px; color:#64748b; margin-bottom:16px;">
                        Enter your college <strong>SIS ID</strong> or registered Email address to receive password reset instructions.
                    </p>
                    <div style="display:flex; flex-direction:column; gap:12px;">
                        <input type="text" id="resetSisId" placeholder="Enter SIS ID or Email (e.g. CSE12345)" style="padding:12px 16px; border:1px solid #cbd5e1; border-radius:10px; font-size:14px; outline:none;" />
                        <button onclick="submitPasswordReset()" style="background:#0879f9; color:#fff; border:none; padding:12px; border-radius:10px; font-weight:600; cursor:pointer;">Send Password Reset Link</button>
                    </div>
                    <div id="resetFeedback" style="margin-top:12px; font-size:13px; color:#166534; font-weight:600; display:none;"></div>
                </div>
            </div>
        </div>
        `;
        modalWrapper.insertAdjacentHTML("beforeend", html);
    };

    window.submitPasswordReset = function() {
        const input = document.getElementById("resetSisId");
        const feedback = document.getElementById("resetFeedback");
        if (!input || !input.value.trim()) return;
        feedback.style.display = "block";
        feedback.textContent = `✅ Password reset token generated for ${input.value.trim()}. Check your college inbox!`;
        setTimeout(() => closeModal("forgotPassModal"), 2200);
    };

    // 8. ASSIGN HOD & FACULTY TO DEPARTMENT MODAL (For Admin)
    window.openAssignHodFacultyModal = function () {
        const modalId = "assignHodModal";
        if (document.getElementById(modalId)) return;

        const html = `
        <div class="dm-modal-overlay show" id="${modalId}">
            <div class="dm-modal-card" style="max-width: 580px;">
                <div class="dm-modal-header">
                    <div class="dm-modal-title">
                        <i class="fa-solid fa-user-gear" style="color:#4f46e5;"></i>
                        <h3>Assign HOD & Faculty Access</h3>
                    </div>
                    <button class="dm-modal-close" onclick="closeModal('${modalId}')">&times;</button>
                </div>
                <div class="dm-modal-body">
                    <form onsubmit="event.preventDefault(); saveHodAssignment();">
                        <div style="display:flex; flex-direction:column; gap:16px;">
                            <div>
                                <label style="display:block; font-size:13px; font-weight:600; margin-bottom:6px;">Select User (HOD or Faculty)</label>
                                <select id="assignUserSelect" style="width:100%; padding:10px 14px; border:1px solid #cbd5e1; border-radius:10px;">
                                    <option value="Prof. A. R. Sharma (Faculty)">Prof. A. R. Sharma (Faculty)</option>
                                    <option value="Dr. S. K. Deshmukh (HOD)">Dr. S. K. Deshmukh (HOD)</option>
                                    <option value="Prof. V. K. Patil (Faculty)">Prof. V. K. Patil (Faculty)</option>
                                </select>
                            </div>
                            <div>
                                <label style="display:block; font-size:13px; font-weight:600; margin-bottom:6px;">Target Department</label>
                                <select id="assignDeptSelect" style="width:100%; padding:10px 14px; border:1px solid #cbd5e1; border-radius:10px;">
                                    <option value="CSE">Computer Science & Engineering (CSE)</option>
                                    <option value="IT">Information Technology (IT)</option>
                                    <option value="ECE">Electronics & Communication (ECE)</option>
                                    <option value="MECH">Mechanical Engineering (MECH)</option>
                                </select>
                            </div>
                            <div>
                                <label style="display:block; font-size:13px; font-weight:600; margin-bottom:6px;">Permissions</label>
                                <div style="display:flex; gap:16px;">
                                    <label><input type="checkbox" checked /> View Dept Documents</label>
                                    <label><input type="checkbox" checked /> Upload Dept Documents</label>
                                    <label><input type="checkbox" checked /> Ask AI on Dept Files</label>
                                </div>
                            </div>
                            <button type="submit" style="background:#4f46e5; color:#fff; border:none; padding:12px; border-radius:10px; font-weight:600; cursor:pointer;">Save Department Access Mapping</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
        `;
        modalWrapper.insertAdjacentHTML("beforeend", html);
    };

    window.saveHodAssignment = function() {
        const user = document.getElementById("assignUserSelect").value;
        const dept = document.getElementById("assignDeptSelect").value;
        alert(`✅ Successfully assigned ${user} to ${dept} department!`);
        closeModal("assignHodModal");
    };

    // 9. STUDENT PERSONAL DOCUMENTS MODAL
    window.openStudentPersonalDocsModal = function (docName) {
        const modalId = "personalDocModal";
        if (document.getElementById(modalId)) return;

        const currentUserName = localStorage.getItem("documind_user_name") || "Student";
        const currentSisId = localStorage.getItem("documind_sis_id") || "";

        const html = `
        <div class="dm-modal-overlay show" id="${modalId}">
            <div class="dm-modal-card">
                <div class="dm-modal-header">
                    <div class="dm-modal-title">
                        <i class="fa-solid fa-file-pdf" style="color:#e11d48;"></i>
                        <h3>Student Document Viewer: ${escapeHtml(docName || "Personal Document")}</h3>
                    </div>
                    <button class="dm-modal-close" onclick="closeModal('${modalId}')">&times;</button>
                </div>
                <div class="dm-modal-body" style="text-align:center;">
                    <div style="background:#f1f5f9; border:2px dashed #cbd5e1; border-radius:14px; padding:40px 20px; margin-bottom:20px;">
                        <i class="fa-solid fa-certificate" style="font-size:48px; color:#4f46e5; margin-bottom:12px;"></i>
                        <h3 style="margin:0 0 6px 0;">Official College Document</h3>
                        <p style="font-size:14px; color:#64748b;">Issued to: ${escapeHtml(currentUserName)} ${currentSisId ? '(SIS: ' + escapeHtml(currentSisId) + ')' : ''}</p>
                        <span class="dm-badge green">Verified & Digitally Signed</span>
                    </div>
                    <button onclick="alert('Downloading PDF file...')" style="background:#0f172a; color:#fff; border:none; padding:10px 20px; border-radius:10px; cursor:pointer; font-weight:600;">
                        <i class="fa-solid fa-download"></i> Download Verified Document
                    </button>
                </div>
            </div>
        </div>
        `;
        modalWrapper.insertAdjacentHTML("beforeend", html);
    };

    function escapeHtml(str) {
        return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }
})();
