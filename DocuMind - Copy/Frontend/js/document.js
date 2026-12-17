/* =========================================================
   DOCUMIND - DOCUMENTS PAGE
   JavaScript
   ========================================================= */

const searchInput = document.getElementById("searchInput");
const departmentFilter = document.getElementById("departmentFilter");
const classFilter = document.getElementById("classFilter");
const typeFilter = document.getElementById("typeFilter");
const documentsBody = document.getElementById("documentsBody");
const documentCount = document.getElementById("documentCount");
const uploadButton = document.getElementById("uploadButton");
const previousPage = document.getElementById("previousPage");
const nextPage = document.getElementById("nextPage");

/* =========================================================
   SEARCH + FILTER FUNCTION
   ========================================================= */
function filterDocuments() {
    if (!documentsBody) return;
    const searchValue = (searchInput ? searchInput.value : "").toLowerCase().trim();
    const departmentValue = departmentFilter ? departmentFilter.value : "all";
    const classValue = classFilter ? classFilter.value : "all";
    const typeValue = typeFilter ? typeFilter.value : "all";

    const rows = Array.from(documentsBody.querySelectorAll("tr"));
    let visibleCount = 0;

    rows.forEach(function (row) {
        if (!row.dataset || !row.dataset.title) return;

        const title = (row.dataset.title || "").toLowerCase();
        const department = row.dataset.department || "all";
        const documentClass = row.dataset.class || "all";
        const type = row.dataset.type || "PDF";

        const matchesSearch = title.includes(searchValue);
        const matchesDepartment = departmentValue === "all" || department === departmentValue;
        const matchesClass = classValue === "all" || documentClass === classValue;
        const matchesType = typeValue === "all" || type === typeValue;

        if (matchesSearch && matchesDepartment && matchesClass && matchesType) {
            row.style.display = "";
            visibleCount++;
        } else {
            row.style.display = "none";
        }
    });

    updateDocumentCount(visibleCount, rows.length);
}

function updateDocumentCount(visibleCount, totalCount) {
    if (!documentCount) return;
    if (visibleCount === 0) {
        documentCount.textContent = "No documents found";
    } else {
        documentCount.textContent = `Showing 1-${visibleCount} of ${totalCount || visibleCount}`;
    }
}

if (searchInput) searchInput.addEventListener("input", filterDocuments);
if (departmentFilter) departmentFilter.addEventListener("change", filterDocuments);
if (classFilter) classFilter.addEventListener("change", filterDocuments);
if (typeFilter) typeFilter.addEventListener("change", filterDocuments);

const currentRole = (localStorage.getItem("documind_user_role") || "student").toLowerCase();

if (uploadButton) {
    if (["admin", "superadmin", "faculty", "hod"].includes(currentRole)) {
        uploadButton.style.display = "inline-flex";
        uploadButton.addEventListener("click", function () {
            window.location.href = "upload_doc.html";
        });
    } else {
        uploadButton.style.setProperty("display", "none", "important");
    }
}

/* =========================================================
   FETCH DOCUMENTS FROM POSTGRESQL DATABASE
   ========================================================= */
async function loadDocumentsFromDatabase() {
    if (!documentsBody) return;
    try {
        const userRole = (localStorage.getItem("documind_user_role") || "STUDENT").toUpperCase();
        let docs = [];
        if (window.DocuMindAPI && window.DocuMindAPI.fetchDocuments) {
            docs = await window.DocuMindAPI.fetchDocuments(userRole);
        } else {
            const res = await fetch("http://localhost:8000/api/documents?role=" + userRole);
            if (res.ok) docs = await res.json();
        }

        if (!docs || docs.length === 0) {
            documentsBody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align: center; color: #888; padding: 24px;">
                        No documents found in PostgreSQL database. Upload a new document to get started.
                    </td>
                </tr>
            `;
            if (documentCount) documentCount.textContent = "Showing 0 documents";
            return;
        }

        documentsBody.innerHTML = docs.map(doc => {
            const dept = doc.department || "General";
            const docType = doc.document_type || "PDF";
            const assignedTo = doc.assigned_to || "All Students";
            const viewUrl = `http://localhost:8000/api/documents/${doc.id}/view`;
            const downloadUrl = `http://localhost:8000/api/documents/${doc.id}/download`;
            return `
                <tr data-title="${doc.title || ''}" data-department="${dept}" data-class="all" data-type="${docType}">
                    <td><span class="document-title"><strong>${doc.title}</strong></span></td>
                    <td>${dept}</td>
                    <td>All Classes</td>
                    <td><span style="font-weight: 500; color: ${assignedTo === 'All Students' ? '#4b5563' : '#2563eb'};">${assignedTo}</span></td>
                    <td><span class="file-type" style="padding: 2px 8px; background: #eef2ff; color: #4f46e5; border-radius: 4px; font-weight: 600;">${docType}</span></td>
                    <td>${doc.upload_date || 'Recent'}</td>
                    <td>
                        <a href="${viewUrl}" target="_blank" title="View Document" style="display: inline-flex; align-items: center; justify-content: center; text-decoration: none; padding: 6px 10px; margin-right: 6px; border-radius: 6px; background: #eef2ff; color: #4f46e5; font-size: 14px;">
                            <i class="fa-solid fa-eye"></i>
                        </a>
                        <a href="${downloadUrl}" download title="Download PDF" style="display: inline-flex; align-items: center; justify-content: center; text-decoration: none; padding: 6px 10px; border-radius: 6px; background: #f0fdf4; color: #16a34a; font-size: 14px;">
                            <i class="fa-solid fa-download"></i>
                        </a>
                        <button onclick="handleDeleteDocument(${doc.id}, '${escapeJs(doc.title || 'Document')}')" title="Delete Document" style="display: inline-flex; align-items: center; justify-content: center; border: 1px solid #fee2e2; cursor: pointer; padding: 6px 10px; margin-left: 6px; border-radius: 6px; background: #fef2f2; color: #dc2626; font-size: 14px;">
                            <i class="fa-regular fa-trash-can"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join("");

        if (documentCount) {
            documentCount.textContent = `Showing 1-${docs.length} of ${docs.length}`;
        }
    } catch (e) {
        console.error("Error loading documents:", e);
        documentsBody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; color: #d9534f; padding: 24px;">
                    Failed to load documents from database backend. Make sure FastAPI server is running.
                </td>
            </tr>
        `;
    }
}

function escapeJs(str) {
    if (!str) return '';
    return String(str).replace(/'/g, "\\'").replace(/"/g, '\\"');
}

async function handleDeleteDocument(docId, title) {
    const confirmation = confirm(`Are you sure you want to delete "${title}"?`);
    if (!confirmation) return;

    try {
        if (window.DocuMindAPI && window.DocuMindAPI.deleteDocument) {
            await window.DocuMindAPI.deleteDocument(docId);
        } else {
            const res = await fetch(`http://localhost:8000/api/documents/${docId}`, { method: "DELETE" });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.detail || "Failed to delete document");
            }
        }
        alert(`Document "${title}" deleted successfully!`);
        loadDocumentsFromDatabase();
    } catch (e) {
        alert("Failed to delete document: " + e.message);
    }
}

document.addEventListener("DOMContentLoaded", loadDocumentsFromDatabase);