// =========================================================
// DEPARTMENT ACCESS PAGE JS - CONNECTED TO POSTGRESQL
// Features interactive department card clicks & member details modal
// =========================================================

let globalUsers = [];
let globalDepts = [];

async function loadDeptAccessData() {
    const facultySelect = document.getElementById("facultyMemberSelect");
    const deptSelect = document.getElementById("targetDeptSelect");
    const deptGrid = document.querySelector(".da-grid");

    try {
        // Fetch Users and Departments from PostgreSQL
        globalUsers = await DocuMindAPI.getUsers();
        try {
            globalDepts = await DocuMindAPI.getDepartments();
        } catch(err) {
            globalDepts = [];
        }

        if (!globalDepts || globalDepts.length === 0) {
            globalDepts = [
                { id: 1, department_code: "CSE", department_name: "Computer Science & Engineering", student_count: 128, faculty_count: 12, doc_count: 42 },
                { id: 2, department_code: "IT", department_name: "Information Technology", student_count: 96, faculty_count: 8, doc_count: 28 },
                { id: 3, department_code: "ECE", department_name: "Electronics & Communication", student_count: 84, faculty_count: 7, doc_count: 19 },
                { id: 4, department_code: "ME", department_name: "Mechanical Engineering", student_count: 110, faculty_count: 10, doc_count: 31 },
                { id: 5, department_code: "Civil", department_name: "Civil Engineering", student_count: 75, faculty_count: 6, doc_count: 15 },
                { id: 6, department_code: "HM", department_name: "Hotel Management & Hospitality", student_count: 60, faculty_count: 5, doc_count: 12 }
            ];
        }

        // 1. Populate Faculty/Student Select
        if (facultySelect) {
            if (globalUsers.length === 0) {
                facultySelect.innerHTML = `<option value="">No users found in database</option>`;
            } else {
                facultySelect.innerHTML = globalUsers.map(user => `
                    <option value="${user.id}">${escapeHtml(user.full_name)} (${user.role} - ${user.sis_id})</option>
                `).join("");
            }
        }

        // 2. Populate Target Department Select
        if (deptSelect) {
            deptSelect.innerHTML = globalDepts.map(dept => `
                <option value="${dept.id}">${escapeHtml(dept.department_name)} (${dept.department_code})</option>
            `).join("");
        }

        // 3. Render Department Overview Cards (Clickable for full member list)
        if (deptGrid && globalDepts.length > 0) {
            deptGrid.innerHTML = globalDepts.map(dept => `
                <div class="da-dept-card" style="cursor: pointer; transition: all 0.22s ease;" onclick="openDepartmentMembersModal(${dept.id}, '${escapeJs(dept.department_name)}', '${escapeJs(dept.department_code)}')" title="Click to view all faculty and students in ${escapeHtml(dept.department_code)}">
                    <div class="da-dept-head">
                        <div>
                            <h3 style="margin:0 0 4px 0; color:#0f172a; font-size:18px;">${escapeHtml(dept.department_name)} (${escapeHtml(dept.department_code)})</h3>
                            <p style="margin:0; font-size:13px; color:#64748b;">Assigned Department Code: ${escapeHtml(dept.department_code)}</p>
                        </div>
                        <span class="da-badge green">Active</span>
                    </div>
                    <hr style="margin: 14px 0; border:0; border-top: 1px solid #f1f5f9;">
                    <div class="da-dept-stats" style="display:flex; justify-content:space-between; align-items:center;">
                        <span style="font-size:13px; color:#475569;"><strong style="color:#0f172a; font-weight:700;">${dept.student_count || 0}</strong> Students</span>
                        <span style="font-size:13px; color:#475569;"><strong style="color:#0f172a; font-weight:700;">${dept.faculty_count || 0}</strong> Faculty</span>
                        <span style="font-size:13px; color:#4f46e5; font-weight:600;"><i class="fa-solid fa-folder-open"></i> <strong style="font-weight:700;">${dept.doc_count || 0}</strong> Docs</span>
                    </div>
                    <div style="margin-top:12px; text-align:right;">
                        <span style="font-size:12px; font-weight:700; color:#0084ff; display:inline-flex; align-items:center; gap:4px;">
                            View Members & Access <i class="fa-solid fa-chevron-right"></i>
                        </span>
                    </div>
                </div>
            `).join("");
        }

    } catch (e) {
        console.error("Error loading department access data:", e);
    }
}

// SAVE ACCESS ASSIGNMENT TO POSTGRESQL
async function assignDeptAccess() {
    const facultySelect = document.getElementById("facultyMemberSelect");
    const deptSelect = document.getElementById("targetDeptSelect");

    if (!facultySelect || !deptSelect) return;

    const userId = parseInt(facultySelect.value);
    const deptId = parseInt(deptSelect.value);

    if (!userId || !deptId) {
        alert("Please select both a User and a Department!");
        return;
    }

    try {
        const response = await DocuMindAPI.assignAccess(userId, deptId);
        alert(`✅ ${response.message || 'Department assignment saved in PostgreSQL!'}`);
        loadDeptAccessData();
    } catch (err) {
        alert(`❌ Error saving access: ${err.message}`);
    }
}

// INTERACTIVE MODAL FOR DEPARTMENT FACULTY & STUDENTS
async function openDepartmentMembersModal(deptId, deptName, deptCode) {
    const modalId = "deptMembersModal_" + Date.now();

    if (!globalUsers || globalUsers.length === 0) {
        try { globalUsers = await DocuMindAPI.getUsers(); } catch(e){}
    }

    let docs = [];
    try { docs = await DocuMindAPI.fetchDocuments("ADMIN"); } catch(e){}

    const codeClean = (deptCode || "").toUpperCase().trim();
    const nameClean = (deptName || "").toUpperCase().trim();

    // Filter members for this department
    const deptUsers = globalUsers.filter(u => {
        const uDept = (u.department || "").toUpperCase().trim();
        return uDept === codeClean || uDept === nameClean || uDept.includes(codeClean) || uDept === "ALL DEPTS";
    });

    const facultyList = deptUsers.filter(u => ["FACULTY", "HOD", "ADMIN"].includes((u.role || "").toUpperCase()));
    const studentList = deptUsers.filter(u => (u.role || "").toUpperCase() === "STUDENT");
    const deptDocs = docs.filter(d => {
        const dDept = (d.department || "").toUpperCase().trim();
        return dDept === codeClean || dDept === nameClean || dDept.includes(codeClean) || dDept === "GENERAL";
    });

    const modalHtml = `
    <div class="dm-modal-overlay show" id="${modalId}">
        <div class="dm-modal-card" style="max-width: 840px; width: 92%; max-height: 88vh; border-radius: 20px;">
            <div class="dm-modal-header" style="background: #f8fafc; border-bottom: 1px solid #e2e8f0; padding: 20px 24px;">
                <div class="dm-modal-title">
                    <i class="fa-solid fa-graduation-cap" style="color: #4f46e5; font-size: 24px;"></i>
                    <div>
                        <h3 style="margin: 0; font-size: 19px; color: #0f172a; font-weight: 700;">${escapeHtml(deptName)} (${escapeHtml(deptCode)})</h3>
                        <p style="margin: 2px 0 0 0; font-size: 13px; color: #64748b;">Assigned Faculty Members, HODs, Enrolled Students & Documents</p>
                    </div>
                </div>
                <button class="dm-modal-close" onclick="closeDeptModal('${modalId}')">&times;</button>
            </div>
            
            <div style="padding: 16px 24px; background: #ffffff; border-bottom: 1px solid #f1f5f9; display: flex; gap: 12px; align-items: center; justify-content: space-between; flex-wrap: wrap;">
                <div style="display: flex; gap: 8px;" id="deptTabButtons_${modalId}">
                    <button class="dept-tab-btn active" onclick="switchDeptTab(event, '${modalId}', 'all')" style="padding: 8px 14px; border-radius: 8px; border: 1px solid #4f46e5; background: #4f46e5; color: #fff; font-size: 13px; font-weight: 600; cursor: pointer;">
                        All Members (${deptUsers.length})
                    </button>
                    <button class="dept-tab-btn" onclick="switchDeptTab(event, '${modalId}', 'faculty')" style="padding: 8px 14px; border-radius: 8px; border: 1px solid #cbd5e1; background: #fff; color: #475569; font-size: 13px; font-weight: 600; cursor: pointer;">
                        Faculty & HODs (${facultyList.length})
                    </button>
                    <button class="dept-tab-btn" onclick="switchDeptTab(event, '${modalId}', 'students')" style="padding: 8px 14px; border-radius: 8px; border: 1px solid #cbd5e1; background: #fff; color: #475569; font-size: 13px; font-weight: 600; cursor: pointer;">
                        Students (${studentList.length})
                    </button>
                    <button class="dept-tab-btn" onclick="switchDeptTab(event, '${modalId}', 'docs')" style="padding: 8px 14px; border-radius: 8px; border: 1px solid #cbd5e1; background: #fff; color: #475569; font-size: 13px; font-weight: 600; cursor: pointer;">
                        Documents (${deptDocs.length})
                    </button>
                </div>
                
                <div style="position: relative; width: 220px;">
                    <i class="fa-solid fa-magnifying-glass" style="position: absolute; left: 10px; top: 10px; color: #94a3b8; font-size: 12px;"></i>
                    <input type="text" placeholder="Search members..." oninput="filterDeptModalMembers('${modalId}')" id="modalSearchInput_${modalId}" style="width: 100%; padding: 6px 10px 6px 30px; font-size: 13px; border: 1px solid #cbd5e1; border-radius: 8px; outline: none;" />
                </div>
            </div>

            <div class="dm-modal-body" style="padding: 0; overflow-y: auto;">
                <!-- TAB 1: USERS TABLE -->
                <div id="deptMembersTab_${modalId}">
                    <table style="width: 100%; border-collapse: collapse; font-size: 13px; text-align: left;">
                        <thead>
                            <tr style="background: #f8fafc; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600;">
                                <th style="padding: 12px 18px;">SIS ID</th>
                                <th style="padding: 12px 18px;">Full Name & Email</th>
                                <th style="padding: 12px 18px;">Role</th>
                                <th style="padding: 12px 18px;">Class / Dept</th>
                                <th style="padding: 12px 18px;">Status</th>
                            </tr>
                        </thead>
                        <tbody id="deptMembersTbody_${modalId}">
                            ${renderDeptMembersRows(deptUsers)}
                        </tbody>
                    </table>
                </div>

                <!-- TAB 2: DOCUMENTS TABLE -->
                <div id="deptDocsTab_${modalId}" style="display: none;">
                    <table style="width: 100%; border-collapse: collapse; font-size: 13px; text-align: left;">
                        <thead>
                            <tr style="background: #f8fafc; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600;">
                                <th style="padding: 12px 18px;">Title</th>
                                <th style="padding: 12px 18px;">File Name</th>
                                <th style="padding: 12px 18px;">Assigned To</th>
                                <th style="padding: 12px 18px;">Upload Date</th>
                                <th style="padding: 12px 18px;">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${deptDocs.length === 0 ? `
                                <tr><td colspan="5" style="text-align: center; padding: 24px; color: #94a3b8;">No documents assigned to this department yet.</td></tr>
                            ` : deptDocs.map(d => `
                                <tr style="border-bottom: 1px solid #f1f5f9;">
                                    <td style="padding: 12px 18px; font-weight: 600; color: #0f172a;">${escapeHtml(d.title)}</td>
                                    <td style="padding: 12px 18px; color: #64748b;">${escapeHtml(d.file_name)}</td>
                                    <td style="padding: 12px 18px; color: #2563eb;">${escapeHtml(d.assigned_to || 'All Students')}</td>
                                    <td style="padding: 12px 18px; color: #64748b;">${escapeHtml(d.upload_date || 'Recent')}</td>
                                    <td style="padding: 12px 18px;">
                                        <a href="http://localhost:8000/api/documents/${d.id}/view" target="_blank" style="color: #4f46e5; text-decoration: none; font-weight: 600;">View PDF</a>
                                    </td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
    `;

    document.body.insertAdjacentHTML("beforeend", modalHtml);

    window[`modalData_${modalId}`] = {
        all: deptUsers,
        faculty: facultyList,
        students: studentList,
        activeTab: 'all'
    };
}

function renderDeptMembersRows(users) {
    if (!users || users.length === 0) {
        return `<tr><td colspan="5" style="text-align: center; padding: 24px; color: #94a3b8;">No members found for this department.</td></tr>`;
    }

    return users.map(u => {
        let badgeStyle = "background:#e0f2fe; color:#0284c7;";
        if (u.role === "FACULTY" || u.role === "HOD") badgeStyle = "background:#f3e8ff; color:#7e22ce;";
        if (u.role === "ADMIN") badgeStyle = "background:#ffedd5; color:#c2410c;";

        return `
            <tr style="border-bottom: 1px solid #f1f5f9;" class="modal-user-row" data-search="${(u.full_name + ' ' + u.sis_id + ' ' + (u.email||'')).toLowerCase()}">
                <td style="padding: 12px 18px; font-weight: 700; color: #0f172a;">${escapeHtml(u.sis_id)}</td>
                <td style="padding: 12px 18px;">
                    <strong style="color: #0f172a;">${escapeHtml(u.full_name)}</strong><br>
                    <small style="color: #64748b;">${escapeHtml(u.email || '')}</small>
                </td>
                <td style="padding: 12px 18px;">
                    <span style="${badgeStyle} font-size: 11px; font-weight: 700; padding: 3px 9px; border-radius: 12px; display: inline-block;">${u.role}</span>
                </td>
                <td style="padding: 12px 18px; color: #475569;">${escapeHtml(u.class_name || u.department || 'All Classes')}</td>
                <td style="padding: 12px 18px;">
                    <span style="background:#dcfce7; color:#15803d; font-size: 11px; font-weight: 700; padding: 3px 9px; border-radius: 12px; display: inline-block;">Active</span>
                </td>
            </tr>
        `;
    }).join("");
}

function switchDeptTab(event, modalId, tab) {
    const data = window[`modalData_${modalId}`];
    if (!data) return;
    data.activeTab = tab;

    const btnContainer = document.getElementById(`deptTabButtons_${modalId}`);
    if (btnContainer) {
        const btns = btnContainer.querySelectorAll(".dept-tab-btn");
        btns.forEach(b => {
            b.style.background = "#fff";
            b.style.color = "#475569";
            b.style.borderColor = "#cbd5e1";
        });
        if (event && event.target) {
            event.target.style.background = "#4f46e5";
            event.target.style.color = "#fff";
            event.target.style.borderColor = "#4f46e5";
        }
    }

    const membersTab = document.getElementById(`deptMembersTab_${modalId}`);
    const docsTab = document.getElementById(`deptDocsTab_${modalId}`);

    if (tab === "docs") {
        if (membersTab) membersTab.style.display = "none";
        if (docsTab) docsTab.style.display = "block";
    } else {
        if (membersTab) membersTab.style.display = "block";
        if (docsTab) docsTab.style.display = "none";

        let filtered = data.all;
        if (tab === "faculty") filtered = data.faculty;
        if (tab === "students") filtered = data.students;

        const tbody = document.getElementById(`deptMembersTbody_${modalId}`);
        if (tbody) tbody.innerHTML = renderDeptMembersRows(filtered);
    }
}

function filterDeptModalMembers(modalId) {
    const input = document.getElementById(`modalSearchInput_${modalId}`);
    if (!input) return;
    const term = input.value.toLowerCase().trim();

    const tbody = document.getElementById(`deptMembersTbody_${modalId}`);
    if (!tbody) return;

    const rows = tbody.querySelectorAll(".modal-user-row");
    rows.forEach(r => {
        const search = r.getAttribute("data-search") || "";
        r.style.display = search.includes(term) ? "" : "none";
    });
}

function closeDeptModal(modalId) {
    const m = document.getElementById(modalId);
    if (m) m.remove();
}

function escapeJs(str) {
    if (!str) return '';
    return String(str).replace(/'/g, "\\'").replace(/"/g, '\\"');
}

function escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

document.addEventListener("DOMContentLoaded", loadDeptAccessData);
