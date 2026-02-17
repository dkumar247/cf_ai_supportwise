// Frontend HTML served inline
export const FRONTEND_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>SupportWise — AI Knowledge Base</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    :root {
      --cf-orange: #F6821F;
      --cf-orange-dark: #E06B10;
      --cf-orange-light: #FFF3E8;
      --cf-dark: #1A1A2E;
      --cf-gray: #404040;
      --cf-light-gray: #F4F4F5;
      --cf-white: #FFFFFF;
      --cf-border: #E5E5E5;
      --radius: 12px;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: var(--cf-light-gray);
      color: var(--cf-gray);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    .header {
      background: var(--cf-dark);
      color: white;
      padding: 16px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      box-shadow: 0 2px 8px rgba(0,0,0,0.15);
    }
    .header-left { display: flex; align-items: center; gap: 12px; }
    .logo {
      width: 36px; height: 36px;
      background: var(--cf-orange);
      border-radius: 8px;
      display: flex; align-items: center; justify-content: center;
      font-weight: 700; font-size: 18px;
    }
    .header h1 { font-size: 20px; font-weight: 600; }
    .header h1 span { color: var(--cf-orange); }
    .header-badge {
      font-size: 11px;
      background: rgba(246, 130, 31, 0.2);
      color: var(--cf-orange);
      padding: 4px 10px;
      border-radius: 20px;
      font-weight: 500;
    }
    .main {
      flex: 1; display: flex;
      max-width: 1200px; width: 100%;
      margin: 0 auto; padding: 24px; gap: 24px;
    }
    .sidebar { width: 320px; flex-shrink: 0; display: flex; flex-direction: column; gap: 16px; }
    .card {
      background: var(--cf-white);
      border-radius: var(--radius);
      border: 1px solid var(--cf-border);
      overflow: hidden;
    }
    .card-header {
      padding: 16px 20px; font-weight: 600; font-size: 14px;
      border-bottom: 1px solid var(--cf-border);
      display: flex; align-items: center; gap: 8px;
    }
    .card-body { padding: 20px; }
    .upload-zone {
      border: 2px dashed var(--cf-border);
      border-radius: 8px; padding: 32px 20px;
      text-align: center; cursor: pointer; transition: all 0.2s;
    }
    .upload-zone:hover, .upload-zone.dragover {
      border-color: var(--cf-orange);
      background: var(--cf-orange-light);
    }
    .upload-zone .icon { font-size: 32px; margin-bottom: 8px; }
    .upload-zone p { font-size: 13px; color: #888; }
    .upload-zone .formats { font-size: 11px; color: #aaa; margin-top: 6px; }
    #fileInput { display: none; }
    .doc-list { list-style: none; max-height: 200px; overflow-y: auto; }
    .doc-item {
      display: flex; align-items: center; gap: 10px;
      padding: 10px 0; border-bottom: 1px solid var(--cf-light-gray); font-size: 13px;
    }
    .doc-item:last-child { border-bottom: none; }
    .doc-icon {
      width: 32px; height: 32px; border-radius: 6px;
      background: var(--cf-orange-light); color: var(--cf-orange);
      display: flex; align-items: center; justify-content: center;
      font-size: 14px; flex-shrink: 0;
    }
    .doc-info { flex: 1; min-width: 0; }
    .doc-name { font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .doc-meta { font-size: 11px; color: #999; }
    .doc-empty { text-align: center; color: #aaa; font-size: 13px; padding: 16px 0; }
    .chat-area { flex: 1; display: flex; flex-direction: column; }
    .chat-card { flex: 1; display: flex; flex-direction: column; }
    .chat-messages {
      flex: 1; padding: 20px; overflow-y: auto;
      min-height: 400px; max-height: calc(100vh - 280px);
      display: flex; flex-direction: column; gap: 16px;
    }
    .message { display: flex; gap: 12px; max-width: 85%; animation: fadeIn 0.3s ease; }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .message.user { align-self: flex-end; flex-direction: row-reverse; }
    .msg-avatar {
      width: 32px; height: 32px; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      font-size: 14px; flex-shrink: 0;
    }
    .message.assistant .msg-avatar { background: var(--cf-orange); color: white; }
    .message.user .msg-avatar { background: var(--cf-dark); color: white; }
    .msg-content {
      background: var(--cf-white); border: 1px solid var(--cf-border);
      border-radius: 12px; padding: 12px 16px; font-size: 14px; line-height: 1.6;
    }
    .message.user .msg-content { background: var(--cf-dark); color: white; border: none; }
    .citations { margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--cf-border); }
    .citations-label {
      font-size: 11px; font-weight: 600; color: #888;
      text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 6px;
    }
    .citation-chip {
      display: inline-block; font-size: 11px;
      background: var(--cf-orange-light); color: var(--cf-orange-dark);
      padding: 3px 8px; border-radius: 4px; margin: 2px 4px 2px 0; cursor: default;
    }
    .citation-chip:hover { background: var(--cf-orange); color: white; }
    .welcome {
      flex: 1; display: flex; flex-direction: column;
      align-items: center; justify-content: center;
      padding: 40px; text-align: center; color: #999;
    }
    .welcome .icon { font-size: 48px; margin-bottom: 16px; }
    .welcome h3 { color: var(--cf-gray); font-size: 18px; margin-bottom: 8px; }
    .welcome p { font-size: 14px; max-width: 360px; }
    .chat-input-area {
      padding: 16px 20px; border-top: 1px solid var(--cf-border);
      display: flex; gap: 10px; align-items: flex-end;
    }
    .chat-input-area textarea {
      flex: 1; border: 1px solid var(--cf-border); border-radius: 8px;
      padding: 10px 14px; font-size: 14px; font-family: inherit;
      resize: none; min-height: 44px; max-height: 120px;
      outline: none; transition: border-color 0.2s;
    }
    .chat-input-area textarea:focus { border-color: var(--cf-orange); }
    .send-btn {
      width: 44px; height: 44px; background: var(--cf-orange);
      border: none; border-radius: 8px; color: white; font-size: 18px;
      cursor: pointer; transition: background 0.2s;
      display: flex; align-items: center; justify-content: center;
    }
    .send-btn:hover { background: var(--cf-orange-dark); }
    .send-btn:disabled { opacity: 0.5; cursor: not-allowed; }
    .typing-indicator { display: flex; gap: 4px; padding: 8px 0; }
    .typing-indicator span {
      width: 8px; height: 8px; border-radius: 50%;
      background: var(--cf-orange); animation: bounce 1.4s infinite ease-in-out;
    }
    .typing-indicator span:nth-child(2) { animation-delay: 0.2s; }
    .typing-indicator span:nth-child(3) { animation-delay: 0.4s; }
    @keyframes bounce {
      0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
      40% { transform: scale(1); opacity: 1; }
    }
    .upload-progress {
      margin-top: 12px; font-size: 12px; color: var(--cf-orange);
      display: none; align-items: center; gap: 8px;
    }
    .upload-progress.active { display: flex; }
    .spinner {
      width: 16px; height: 16px;
      border: 2px solid var(--cf-orange-light);
      border-top-color: var(--cf-orange);
      border-radius: 50%; animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    @media (max-width: 768px) {
      .main { flex-direction: column; padding: 16px; }
      .sidebar { width: 100%; }
      .chat-messages { min-height: 300px; max-height: 50vh; }
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="header-left">
      <div class="logo">S</div>
      <h1>Support<span>Wise</span></h1>
    </div>
    <div class="header-badge">Powered by Cloudflare AI</div>
  </div>
  <div class="main">
    <div class="sidebar">
      <div class="card">
        <div class="card-header">📄 Upload Documents</div>
        <div class="card-body">
          <div class="upload-zone" id="uploadZone">
            <div class="icon">☁️</div>
            <p>Drop files here or click to upload</p>
            <div class="formats">Supports .txt, .md, .pdf</div>
          </div>
          <input type="file" id="fileInput" accept=".txt,.md,.pdf,text/plain,text/markdown,application/pdf" />
          <div class="upload-progress" id="uploadProgress">
            <div class="spinner"></div>
            <span id="uploadStatus">Processing document...</span>
          </div>
        </div>
      </div>
      <div class="card">
        <div class="card-header">📚 Knowledge Base</div>
        <div class="card-body">
          <ul class="doc-list" id="docList">
            <li class="doc-empty">No documents uploaded yet</li>
          </ul>
        </div>
      </div>
      <div class="card">
        <div class="card-header">ℹ️ How it works</div>
        <div class="card-body" style="font-size: 13px; line-height: 1.6; color: #666;">
          <strong>1.</strong> Upload your support docs, FAQs, or guides.<br>
          <strong>2.</strong> Documents are chunked & embedded via Workers AI.<br>
          <strong>3.</strong> Ask questions — the AI searches relevant sections and generates answers with source citations.
        </div>
      </div>
    </div>
    <div class="chat-area">
      <div class="card chat-card">
        <div class="card-header">💬 Ask a Question</div>
        <div class="chat-messages" id="chatMessages">
          <div class="welcome" id="welcome">
            <div class="icon">🔍</div>
            <h3>Ask anything about your docs</h3>
            <p>Upload support documents, then ask questions. SupportWise will find answers with source citations.</p>
          </div>
        </div>
        <div class="chat-input-area">
          <textarea id="questionInput" placeholder="Ask a question about your documentation..." rows="1"
            onkeydown="if(event.key==='Enter' && !event.shiftKey){event.preventDefault();askQuestion()}"></textarea>
          <button class="send-btn" onclick="askQuestion()" id="sendBtn" title="Send">➤</button>
        </div>
      </div>
    </div>
  </div>
  <script>
    const sessionId = "session-" + Math.random().toString(36).substr(2, 9);
    const documents = [];
    let isLoading = false;
    const uploadZone = document.getElementById("uploadZone");
    const fileInput = document.getElementById("fileInput");
    const uploadProgress = document.getElementById("uploadProgress");
    const uploadStatus = document.getElementById("uploadStatus");
    const docList = document.getElementById("docList");
    const chatMessages = document.getElementById("chatMessages");
    const questionInput = document.getElementById("questionInput");
    const sendBtn = document.getElementById("sendBtn");
    const welcome = document.getElementById("welcome");

    uploadZone.addEventListener("click", () => fileInput.click());
    uploadZone.addEventListener("dragover", (e) => { e.preventDefault(); uploadZone.classList.add("dragover"); });
    uploadZone.addEventListener("dragleave", () => uploadZone.classList.remove("dragover"));
    uploadZone.addEventListener("drop", (e) => {
      e.preventDefault(); uploadZone.classList.remove("dragover");
      if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
    });
    fileInput.addEventListener("change", () => { if (fileInput.files.length) handleFile(fileInput.files[0]); });

    async function handleFile(file) {
      const ext = file.name.split(".").pop().toLowerCase();
      if (!["txt","md","pdf"].includes(ext)) { alert("Please upload a .txt, .md, or .pdf file"); return; }
      uploadProgress.classList.add("active");
      uploadStatus.textContent = 'Processing "' + file.name + '"...';
      try {
        const form = new FormData();
        form.append("file", file);
        const res = await fetch("/api/upload", { method: "POST", body: form });
        const data = await res.json();
        if (res.ok) {
          documents.push({ name: file.name, chunks: data.chunksCreated });
          renderDocList();
          uploadStatus.textContent = "✓ " + data.message;
          setTimeout(() => uploadProgress.classList.remove("active"), 3000);
        } else {
          uploadStatus.textContent = "✗ " + data.error;
          setTimeout(() => uploadProgress.classList.remove("active"), 4000);
        }
      } catch (err) {
        uploadStatus.textContent = "✗ Upload failed: " + err.message;
        setTimeout(() => uploadProgress.classList.remove("active"), 4000);
      }
      fileInput.value = "";
    }

    function renderDocList() {
      if (documents.length === 0) {
        docList.innerHTML = '<li class="doc-empty">No documents uploaded yet</li>';
        return;
      }
      docList.innerHTML = documents.map((d) =>
        '<li class="doc-item"><div class="doc-icon">' + (d.name.endsWith(".pdf") ? "📕" : "📄") +
        '</div><div class="doc-info"><div class="doc-name">' + escapeHtml(d.name) +
        '</div><div class="doc-meta">' + d.chunks + ' chunks indexed</div></div></li>'
      ).join("");
    }

    async function askQuestion() {
      const q = questionInput.value.trim();
      if (!q || isLoading) return;
      isLoading = true; sendBtn.disabled = true;
      welcome.style.display = "none";
      appendMessage("user", q);
      questionInput.value = ""; autoResize(questionInput);
      const typingEl = appendTyping();
      try {
        const res = await fetch("/api/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: q, sessionId }),
        });
        const data = await res.json();
        typingEl.remove();
        if (res.ok) { appendMessage("assistant", data.answer, data.citations); }
        else { appendMessage("assistant", "Sorry, an error occurred: " + data.error); }
      } catch (err) {
        typingEl.remove();
        appendMessage("assistant", "Connection error: " + err.message);
      }
      isLoading = false; sendBtn.disabled = false; questionInput.focus();
    }

    function appendMessage(role, content, citations) {
      const div = document.createElement("div");
      div.className = "message " + role;
      let citationHtml = "";
      if (citations && citations.length > 0) {
        citationHtml = '<div class="citations"><div class="citations-label">Sources</div>' +
          citations.map((c) =>
            '<span class="citation-chip" title="' + escapeHtml(c.text.substring(0, 100)) + '...">' +
            escapeHtml(c.documentName) + " §" + (c.chunkIndex + 1) + " (" + Math.round(c.score * 100) + '%)</span>'
          ).join("") + '</div>';
      }
      div.innerHTML = '<div class="msg-avatar">' + (role === "user" ? "U" : "S") +
        '</div><div class="msg-content">' + escapeHtml(content).replace(/\\n/g, "<br>") + citationHtml + '</div>';
      chatMessages.appendChild(div);
      chatMessages.scrollTop = chatMessages.scrollHeight;
      return div;
    }

    function appendTyping() {
      const div = document.createElement("div");
      div.className = "message assistant";
      div.innerHTML = '<div class="msg-avatar">S</div><div class="msg-content">' +
        '<div class="typing-indicator"><span></span><span></span><span></span></div></div>';
      chatMessages.appendChild(div);
      chatMessages.scrollTop = chatMessages.scrollHeight;
      return div;
    }

    function escapeHtml(str) {
      const d = document.createElement("div");
      d.textContent = str;
      return d.innerHTML;
    }

    questionInput.addEventListener("input", () => autoResize(questionInput));
    function autoResize(el) {
      el.style.height = "auto";
      el.style.height = Math.min(el.scrollHeight, 120) + "px";
    }
  </script>
</body>
</html>`;
