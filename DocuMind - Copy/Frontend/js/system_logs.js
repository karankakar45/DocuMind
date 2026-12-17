// =========================================================
// SYSTEM LOGS PAGE JS - CONNECTED TO FASTAPI & POSTGRESQL
// =========================================================

async function loadSystemLogsFromBackend() {
    const tbody = document.getElementById("logTableBody");
    if (!tbody) return;

    const userRole = (localStorage.getItem("documind_user_role") || "").toUpperCase();

    try {
        let logs = [];
        if (window.DocuMindAPI && window.DocuMindAPI.getLogs) {
            logs = await window.DocuMindAPI.getLogs();
        } else {
            const sisId = localStorage.getItem("documind_sis_id") || "";
            const res = await fetch(`http://localhost:8000/api/logs?current_role=${encodeURIComponent(userRole)}&sis_id=${encodeURIComponent(sisId)}`);
            if (res.ok) logs = await res.json();
        }

        // SUPERADMIN DATA ISOLATION: Remove Superadmin log entries for non-superadmin users
        if (userRole !== "SUPERADMIN") {
            logs = logs.filter(l => !l.user.toLowerCase().includes("superadmin") && !l.user.toLowerCase().includes("super001"));
        }

        if (!logs || logs.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; color: #888; padding: 24px;">
                        No activity log entries found.
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = logs.map(item => `
            <tr>
                <td>${escapeHtml(item.timestamp)}</td>
                <td><strong>${escapeHtml(item.user)}</strong></td>
                <td>${escapeHtml(item.action)}</td>
                <td><span class="sl-badge ${item.category_badge || 'blue'}">${escapeHtml(item.category)}</span></td>
                <td>${escapeHtml(item.ip_address || '192.168.1.1')}</td>
            </tr>
        `).join("");

    } catch (e) {
        console.error("Error loading system logs:", e);
        tbody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; color: #d9534f; padding: 24px;">
                    Failed to connect to audit log backend.
                </td>
            </tr>
        `;
    }
}

function escapeHtml(str) {
    if (!str) return "";
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

const logSearchInput = document.getElementById("logSearchInput");
if (logSearchInput) {
    logSearchInput.addEventListener("input", function () {
        const query = logSearchInput.value.toLowerCase().trim();
        const rows = document.querySelectorAll("#logTableBody tr");

        rows.forEach(row => {
            const text = row.textContent.toLowerCase();
            row.style.display = text.includes(query) ? "" : "none";
        });
    });
}

document.addEventListener("DOMContentLoaded", loadSystemLogsFromBackend);
