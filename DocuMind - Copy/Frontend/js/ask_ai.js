// =========================================================
// DOCUMIND - ASK AI PAGE JS
// Connects UI Chat Interface to Vector Database + RAG + Gemini API
// =========================================================

function sendPromptText(text) {
    const input = document.getElementById("aiQueryInput");
    if (input) {
        input.value = text;
        executeAiQuery();
    }
}

async function executeAiQuery() {
    const input = document.getElementById("aiQueryInput");
    const chatStream = document.getElementById("chatStream");
    if (!input || !input.value.trim() || !chatStream) return;

    const userQuery = input.value.trim();
    input.value = "";

    // Append User Message
    const userMsgHTML = `
    <div class="ai-msg user">
        <div class="ai-msg-avatar"><i class="fa-regular fa-user"></i></div>
        <div class="ai-msg-content">
            <strong>You</strong>
            <p>${escapeHtml(userQuery)}</p>
        </div>
    </div>
    `;
    chatStream.insertAdjacentHTML("beforeend", userMsgHTML);

    // Append Loading Indicator
    const loadingId = "loading_" + Date.now();
    const loadingHTML = `
    <div class="ai-msg bot" id="${loadingId}">
        <div class="ai-msg-avatar"><i class="fa-solid fa-brain"></i></div>
        <div class="ai-msg-content">
            <strong>DocuMind AI Engine</strong>
            <p><i class="fa-solid fa-circle-notch fa-spin"></i> Searching vector database & processing answer with Gemini AI...</p>
        </div>
    </div>
    `;
    chatStream.insertAdjacentHTML("beforeend", loadingHTML);
    chatStream.scrollTop = chatStream.scrollHeight;

    try {
        let result = null;
        if (window.DocuMindAPI && window.DocuMindAPI.queryAI) {
            result = await window.DocuMindAPI.queryAI(userQuery);
        } else {
            const role = (localStorage.getItem("documind_user_role") || "STUDENT").toUpperCase();
            const sisId = localStorage.getItem("documind_sis_id") || "";
            const res = await fetch("http://localhost:8000/api/query", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ question: userQuery, role: role, sis_id: sisId })
            });
            if (res.ok) result = await res.json();
        }

        const botMsgElem = document.getElementById(loadingId);
        if (botMsgElem) {
            const rawAnswer = result ? result.answer : "Sorry, could not process request.";
            const sourceDocs = (result && result.source_documents) ? result.source_documents : [];
            const sources = (result && result.sources && result.sources.length > 0) 
                ? result.sources.join(", ") 
                : "Accessible Course Documents";

            const formattedHTML = parseMarkdownToHtml(rawAnswer);

            let sourceBoxHTML = "";
            if (sourceDocs.length > 0) {
                const hasDirectButtonsInAnswer = formattedHTML.includes("ai-pdf-link-btn") || formattedHTML.includes("ai-pdf-view-btn") || formattedHTML.includes("/api/documents/");
                let tagsHTML = sourceDocs.map(d => `
                    <div class="ai-source-doc-tag">
                        <i class="fa-solid fa-file-pdf" style="color:#dc2626;"></i>
                        <strong>${escapeHtml(d.title)}</strong>
                        ${!hasDirectButtonsInAnswer ? `
                        <a href="${d.view_url}" target="_blank" rel="noopener" class="ai-source-action-link"><i class="fa-solid fa-eye"></i> View</a>
                        <a href="${d.download_url}" target="_blank" rel="noopener" class="ai-source-action-link download-link"><i class="fa-solid fa-download"></i> Download PDF</a>
                        ` : ''}
                    </div>
                `).join("");
                sourceBoxHTML = `
                    <div class="ai-source-box">
                        <div class="ai-source-label"><i class="fa-solid fa-quote-left"></i> Source Citation:</div>
                        <div class="ai-source-tags-wrapper">${tagsHTML}</div>
                    </div>
                `;
            } else {
                sourceBoxHTML = `
                    <div style="margin-top:14px; font-size:12px; color:#4f46e5; font-weight:600; background: #eef2ff; padding: 6px 12px; border-radius: 8px; display: inline-block;">
                        <i class="fa-solid fa-quote-left"></i> Source Citation: ${escapeHtml(sources)}
                    </div>
                `;
            }

            botMsgElem.querySelector(".ai-msg-content").innerHTML = `
                <strong>DocuMind AI Engine</strong>
                <div class="ai-rendered-body">
                    ${formattedHTML}
                </div>
                ${sourceBoxHTML}
            `;
        }
    } catch(err) {
        const botMsgElem = document.getElementById(loadingId);
        if (botMsgElem) {
            botMsgElem.querySelector(".ai-msg-content").innerHTML = `
                <strong>DocuMind AI Engine</strong>
                <p style="color: #d9534f;">Failed to connect to RAG server. Make sure FastAPI is running.</p>
            `;
        }
    }

    chatStream.scrollTop = chatStream.scrollHeight;
}

function parseMarkdownToHtml(markdown) {
    if (!markdown) return "";
    
    // 1. Use marked.js if loaded via CDN
    if (typeof marked !== "undefined") {
        try {
            let htmlResult = "";
            if (typeof marked.parse === "function") htmlResult = marked.parse(markdown);
            else if (typeof marked === "function") htmlResult = marked(markdown);
            
            if (htmlResult) {
                htmlResult = htmlResult.replace(/<a\s+href="([^"]+)"([^>]*)>(.*?)<\/a>/gi, function(match, url, extra, text) {
                    let cleanUrl = url.trim();
                    if (cleanUrl.includes('/api/documents/') || cleanUrl.includes('.pdf') || cleanUrl.includes('download')) {
                        let isView = cleanUrl.includes('/view');
                        let btnClass = isView ? "ai-pdf-view-btn" : "ai-pdf-link-btn";
                        let iconClass = isView ? "fa-eye" : "fa-file-pdf";
                        let cleanText = text.replace(/<[^>]*>/g, '').replace(/[^\x00-\x7F]/g, '').replace(/\*/g, '').trim();
                        if (!cleanText) cleanText = isView ? "View PDF in Browser" : "Download PDF Document";
                        return `<a href="${cleanUrl}" target="_blank" rel="noopener" class="${btnClass}"><i class="fa-solid ${iconClass}"></i> ${cleanText}</a>`;
                    }
                    return `<a href="${cleanUrl}" target="_blank" rel="noopener" class="ai-inline-link">${text}</a>`;
                });
                return htmlResult;
            }
        } catch(e) {}
    }

    // 2. High-precision fallback Markdown & Table parser
    let lines = markdown.split("\n");
    let html = [];
    let inTable = false;

    for (let i = 0; i < lines.length; i++) {
        let line = lines[i].trim();

        if (line.startsWith("|") && line.endsWith("|")) {
            // Divider row: | :--- | :--- |
            if (/^\|[\s\-:]+\|/.test(line)) {
                continue;
            }

            let cells = line.split("|").slice(1, -1).map(c => c.trim());
            
            if (!inTable) {
                inTable = true;
                html.push('<div style="overflow-x:auto;"><table class="ai-table"><thead><tr>');
                cells.forEach(c => html.push(`<th>${formatInlineMarkdown(c)}</th>`));
                html.push('</tr></thead><tbody>');
            } else {
                html.push('<tr>');
                cells.forEach(c => html.push(`<td>${formatInlineMarkdown(c)}</td>`));
                html.push('</tr>');
            }
            continue;
        } else if (inTable) {
            inTable = false;
            html.push('</tbody></table></div>');
        }

        if (line.startsWith("### ")) {
            html.push(`<h3>${formatInlineMarkdown(line.substring(4))}</h3>`);
        } else if (line.startsWith("## ")) {
            html.push(`<h2>${formatInlineMarkdown(line.substring(3))}</h2>`);
        } else if (line.startsWith("# ")) {
            html.push(`<h1>${formatInlineMarkdown(line.substring(2))}</h1>`);
        } else if (line.startsWith("* ") || line.startsWith("- ")) {
            html.push(`<li>${formatInlineMarkdown(line.substring(2))}</li>`);
        } else if (line === "---" || line === "***") {
            html.push('<hr style="border:none; border-top:1px solid #e2e8f0; margin:14px 0;" />');
        } else if (line) {
            html.push(`<p>${formatInlineMarkdown(line)}</p>`);
        }
    }

    if (inTable) {
        html.push('</tbody></table></div>');
    }

    return html.join("");
}

function formatInlineMarkdown(text) {
    if (!text) return "";
    return text
        .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, function(match, label, url) {
            let cleanUrl = url.trim();
            if (cleanUrl.includes('/api/documents/') || cleanUrl.includes('.pdf') || cleanUrl.includes('download')) {
                let isView = cleanUrl.includes('/view');
                let btnClass = isView ? "ai-pdf-view-btn" : "ai-pdf-link-btn";
                let iconClass = isView ? "fa-eye" : "fa-file-pdf";
                let cleanLabel = label.replace(/[^\x00-\x7F]/g, '').replace(/\*/g, '').trim();
                if (!cleanLabel) cleanLabel = isView ? "View PDF in Browser" : "Download PDF Document";
                return `<a href="${cleanUrl}" target="_blank" rel="noopener" class="${btnClass}"><i class="fa-solid ${iconClass}"></i> ${cleanLabel}</a>`;
            }
            return `<a href="${cleanUrl}" target="_blank" rel="noopener" class="ai-inline-link">${label}</a>`;
        });
}

function escapeHtml(str) {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
