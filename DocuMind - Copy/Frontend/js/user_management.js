// =========================================================
// USER MANAGEMENT PAGE JS - CONNECTED TO POSTGRESQL DATABASE
// =========================================================

function toggleAddUserForm() {
    const card = document.getElementById("addUserCard");
    if (card) {
        card.style.display = card.style.display === "none" ? "block" : "none";
    }
}

// 1. FETCH & RENDER USERS FROM POSTGRESQL DATABASE
async function loadUsersFromDatabase() {
    const tbody = document.getElementById("userTableBody");
    if (!tbody) return;

    try {
        const users = await DocuMindAPI.getUsers();
        if (!users || users.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align: center; color: #888; padding: 24px;">
                        No users found in PostgreSQL database. Click "Add New User" to register a student or teacher.
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = users.map(user => {
            let badgeClass = "blue";
            if (user.role === "FACULTY" || user.role === "HOD") badgeClass = "purple";
            if (user.role === "ADMIN") badgeClass = "orange";
            if (user.role === "SUPERADMIN") badgeClass = "dark";

            return `
                <tr>
                    <td><strong>${escapeHtml(user.sis_id)}</strong></td>
                    <td>
                        <strong>${escapeHtml(user.full_name)}</strong><br>
                        <small style="color:#64748b;">${escapeHtml(user.email || '')}</small>
                    </td>
                    <td><span class="um-badge ${badgeClass}">${user.role}</span></td>
                    <td>${escapeHtml(user.department || 'All Depts')}</td>
                    <td>${escapeHtml(user.class_name || 'All Classes')}</td>
                    <td><span class="um-badge green">${user.is_active ? 'Active' : 'Inactive'}</span></td>
                    <td>
                        <button class="action-btn" title="Delete User" style="color: #ef4444;" onclick="removeUserFromDatabase(${user.id}, '${escapeHtml(user.full_name)}')">
                            <i class="fa-solid fa-trash-can"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join("");

    } catch (e) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; color: #d9534f; padding: 24px;">
                    Error connecting to PostgreSQL database server.
                </td>
            </tr>
        `;
    }
}

// 2. ADD NEW USER (STUDENT / TEACHER) TO POSTGRESQL DATABASE
async function addNewUser() {
    const sis = document.getElementById("newSisId").value.trim();
    const name = document.getElementById("newName").value.trim();
    const email = document.getElementById("newEmail").value.trim();
    const password = document.getElementById("newPassword").value.trim();
    const role = document.getElementById("newRole").value;
    const deptElem = document.getElementById("newDept");
    const deptId = deptElem ? parseInt(deptElem.value) : null;
    const classElem = document.getElementById("newClass");
    const className = classElem ? classElem.value.trim() : "";

    if (!sis || !name || !email || !password) {
        alert("Please fill in all required fields!");
        return;
    }

    try {
        const payload = {
            sis_id: sis,
            full_name: name,
            email: email,
            password: password,
            role: role,
            department_id: deptId,
            class_name: className
        };

        const response = await DocuMindAPI.createUser(payload);
        alert(`✅ User ${name} (${sis}) registered successfully in PostgreSQL!`);
        
        toggleAddUserForm();
        loadUsersFromDatabase();

    } catch(err) {
        alert(`❌ Error: ${err.message}`);
    }
}

// 3. DELETE USER FROM POSTGRESQL DATABASE
async function removeUserFromDatabase(userId, userName) {
    if (!confirm(`Are you sure you want to delete user "${userName}" from the database?`)) {
        return;
    }

    try {
        await DocuMindAPI.deleteUser(userId);
        alert(`✅ User "${userName}" removed from PostgreSQL database!`);
        loadUsersFromDatabase();
    } catch(err) {
        alert(`❌ Failed to delete user: ${err.message}`);
    }
}

// 4. LIVE SEARCH FILTER
const userSearchInput = document.getElementById("userSearchInput");
if (userSearchInput) {
    userSearchInput.addEventListener("input", function () {
        const query = userSearchInput.value.toLowerCase().trim();
        const rows = document.querySelectorAll("#userTableBody tr");

        rows.forEach(row => {
            const text = row.textContent.toLowerCase();
            row.style.display = text.includes(query) ? "" : "none";
        });
    });
}

function escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

document.addEventListener("DOMContentLoaded", loadUsersFromDatabase);
