/* =========================================================
   DOCUMIND FRONTEND API UTILITY SERVICE
   Connects Frontend HTML/JS pages to the FastAPI + PostgreSQL Backend
   ========================================================= */

const API_BASE_URL = "http://localhost:8000/api";

const DocuMindAPI = {
    // 1. LOGIN API (SIS ID + PASSWORD)
    async login(sisId, password) {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ sis_id: sisId, password: password })
            });

            if (!response.ok) {
                let errorMsg = "Login failed";
                try {
                    const err = await response.json();
                    errorMsg = err.detail || errorMsg;
                } catch(e) {}
                throw new Error(errorMsg);
            }

            return await response.json();
        } catch (error) {
            throw error;
        }
    },

    // 1B. GOOGLE OAUTH LOGIN API
    async googleLogin(credential) {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/google`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ credential })
            });

            if (!response.ok) {
                let errorMsg = "Google Login failed";
                try {
                    const err = await response.json();
                    errorMsg = err.detail || errorMsg;
                } catch(e) {}
                throw new Error(errorMsg);
            }

            return await response.json();
        } catch (error) {
            throw error;
        }
    },

    // 1C. FETCH BACKEND CONFIG (GOOGLE CLIENT ID)
    async getConfig() {
        const response = await fetch(`${API_BASE_URL}/config`);
        if (!response.ok) {
            throw new Error(`Could not load sign-in configuration (HTTP ${response.status}).`);
        }
        return await response.json();
    },

    // 2. UPLOAD DOCUMENT API
    async uploadDocument(file, title, departmentId, accessType, studentId = null) {
        try {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("title", title);
            if (departmentId) formData.append("department_id", departmentId);
            if (accessType) formData.append("access_type", accessType);
            if (studentId) formData.append("student_id", studentId);
            
            const uploadedBy = localStorage.getItem("documind_sis_id") || localStorage.getItem("documind_user_id") || "";
            if (uploadedBy) formData.append("uploaded_by", uploadedBy);

            const response = await fetch(`${API_BASE_URL}/documents/upload`, {
                method: "POST",
                body: formData
            });

            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.detail || "Upload failed");
            }

            return await response.json();
        } catch (error) {
            throw error;
        }
    },

    // 3. FETCH DOCUMENTS LIST API
    async fetchDocuments(role = null) {
        try {
            const userRole = role || (localStorage.getItem("documind_user_role") || "STUDENT").toUpperCase();
            const sisId = localStorage.getItem("documind_sis_id") || "";
            const response = await fetch(`${API_BASE_URL}/documents?role=${encodeURIComponent(userRole)}&sis_id=${encodeURIComponent(sisId)}`);
            if (!response.ok) throw new Error("Failed to fetch documents from database");
            return await response.json();
        } catch (error) {
            console.error("Database connection error:", error.message);
            return [];
        }
    },

    // 3B. DELETE DOCUMENT API
    async deleteDocument(docId) {
        try {
            const response = await fetch(`${API_BASE_URL}/documents/${docId}`, {
                method: "DELETE"
            });
            if (!response.ok) {
                let errorMsg = "Failed to delete document";
                try {
                    const err = await response.json();
                    errorMsg = err.detail || errorMsg;
                } catch(e) {}
                throw new Error(errorMsg);
            }
            return await response.json();
        } catch (error) {
            throw error;
        }
    },

    // 4. ASK AI QUERY API
    async queryAI(question, documentId = null) {
        try {
            const role = (localStorage.getItem("documind_user_role") || "STUDENT").toUpperCase();
            const sisId = localStorage.getItem("documind_sis_id") || "";

            const response = await fetch(`${API_BASE_URL}/query`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    question: question,
                    document_id: documentId,
                    role: role,
                    sis_id: sisId
                })
            });

            if (!response.ok) throw new Error("AI Query failed");
            return await response.json();
        } catch (error) {
            throw error;
        }
    },

    // 5. FETCH ALL USERS FROM POSTGRESQL API
    async getUsers(roleParam = null) {
        try {
            const currentRole = (localStorage.getItem("documind_user_role") || "").toUpperCase();
            const sisId = localStorage.getItem("documind_sis_id") || "";
            let url = `${API_BASE_URL}/users?current_role=${encodeURIComponent(currentRole)}&sis_id=${encodeURIComponent(sisId)}`;
            if (roleParam) url += `&role=${encodeURIComponent(roleParam)}`;
            const response = await fetch(url);
            if (!response.ok) throw new Error("Failed to fetch users from PostgreSQL");
            return await response.json();
        } catch (error) {
            console.error("Error fetching users:", error.message);
            return [];
        }
    },

    // 6. CREATE USER IN POSTGRESQL API
    async createUser(userData) {
        try {
            const response = await fetch(`${API_BASE_URL}/users`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(userData)
            });

            if (!response.ok) {
                let errDetail = "Failed to create user";
                try {
                    const err = await response.json();
                    errDetail = err.detail || errDetail;
                } catch(e) {}
                throw new Error(errDetail);
            }

            return await response.json();
        } catch (error) {
            throw error;
        }
    },

    // 7. DELETE USER FROM POSTGRESQL API
    async deleteUser(userId) {
        try {
            const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
                method: "DELETE"
            });
            if (!response.ok) throw new Error("Failed to delete user");
            return await response.json();
        } catch (error) {
            throw error;
        }
    },

    // 8. FETCH DEPARTMENTS FROM POSTGRESQL API
    async getDepartments() {
        try {
            const response = await fetch(`${API_BASE_URL}/departments`);
            if (!response.ok) throw new Error("Failed to fetch departments");
            return await response.json();
        } catch (error) {
            console.error("Error fetching departments:", error.message);
            return [];
        }
    },

    // 9. ASSIGN DEPARTMENT ACCESS API
    async assignAccess(userId, departmentId) {
        try {
            const response = await fetch(`${API_BASE_URL}/departments/assign-access`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ user_id: userId, department_id: departmentId })
            });

            if (!response.ok) {
                let errDetail = "Failed to assign department access";
                try {
                    const err = await response.json();
                    errDetail = err.detail || errDetail;
                } catch(e) {}
                throw new Error(errDetail);
            }

            return await response.json();
        } catch (error) {
            throw error;
        }
    },

    // 10. FETCH ACTIVITY & SYSTEM LOGS API
    async getLogs() {
        try {
            const currentRole = (localStorage.getItem("documind_user_role") || "").toUpperCase();
            const sisId = localStorage.getItem("documind_sis_id") || "";
            const response = await fetch(`${API_BASE_URL}/logs?current_role=${encodeURIComponent(currentRole)}&sis_id=${encodeURIComponent(sisId)}`);
            if (!response.ok) throw new Error("Failed to fetch activity logs");
            return await response.json();
        } catch (error) {
            console.error("Error fetching activity logs:", error.message);
            return [];
        }
    },

    // 11. FETCH REAL DASHBOARD STATS API
    async getStats(roleParam = null) {
        try {
            const currentRole = roleParam || (localStorage.getItem("documind_user_role") || "").toUpperCase();
            const sisId = localStorage.getItem("documind_sis_id") || "";
            const response = await fetch(`${API_BASE_URL}/stats?role=${encodeURIComponent(currentRole)}&sis_id=${encodeURIComponent(sisId)}`);
            if (!response.ok) throw new Error("Failed to fetch dashboard stats");
            return await response.json();
        } catch (error) {
            console.error("Error fetching dashboard stats:", error.message);
            return null;
        }
    }
};

window.DocuMindAPI = DocuMindAPI;
