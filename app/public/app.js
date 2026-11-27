// app/public/app.js
// Frontend client logic handling SSE streaming, markdown formatting, citations, and metrics

let currentAbortController = null;
let currentCitations = [];
let queryStartTime = 0;
let firstTokenTime = 0;
let tokenCount = 0;
let rawMarkdownBuffer = '';

// DOM Elements
const queryInput = document.getElementById('queryInput');
const sendBtn = document.getElementById('sendBtn');
const stopBtn = document.getElementById('stopBtn');
const clearBtn = document.getElementById('clearBtn');
const retryBtn = document.getElementById('retryBtn');
const emptyState = document.getElementById('emptyState');
const responseCard = document.getElementById('responseCard');
const userQueryDisplay = document.getElementById('userQueryDisplay');
const loadingIndicator = document.getElementById('loadingIndicator');
const thinkingAccordion = document.getElementById('thinkingAccordion');
const thinkingHeader = document.getElementById('thinkingHeader');
const thinkingTitle = document.getElementById('thinkingTitle');
const thinkingContent = document.getElementById('thinkingContent');
const streamingText = document.getElementById('streamingText');
const citationsContainer = document.getElementById('citationsContainer');
const citationsGrid = document.getElementById('citationsGrid');
const errorBanner = document.getElementById('errorBanner');
const errorMessage = document.getElementById('errorMessage');
const telemetryTtft = document.getElementById('telemetryTtft');
const telemetrySpeed = document.getElementById('telemetrySpeed');

// Modal Elements
const sourceModal = document.getElementById('sourceModal');
const modalTitle = document.getElementById('modalTitle');
const modalDomain = document.getElementById('modalDomain');
const modalSnippet = document.getElementById('modalSnippet');
const modalLink = document.getElementById('modalLink');
const modalCloseBtn = document.getElementById('modalCloseBtn');

// Initialize event listeners
function initApp() {
  document.getElementById('queryForm').addEventListener('submit', (e) => {
    e.preventDefault();
    submitQuery();
  });

  queryInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitQuery();
    }
  });

  stopBtn.addEventListener('click', stopGeneration);
  clearBtn.addEventListener('click', clearInput);
  retryBtn.addEventListener('click', () => {
    errorBanner.classList.add('hidden');
    submitQuery();
  });

  // Presets
  document.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      queryInput.value = btn.getAttribute('data-query');
      submitQuery();
    });
  });

  // Thinking Accordion toggle
  thinkingHeader.addEventListener('click', () => {
    thinkingContent.classList.toggle('hidden');
    const toggleIcon = thinkingHeader.querySelector('.toggle-icon');
    if (toggleIcon) {
      toggleIcon.textContent = thinkingContent.classList.contains('hidden') ? '▸' : '▾';
    }
  });

  // Modal close handlers
  modalCloseBtn.addEventListener('click', closeModal);
  sourceModal.addEventListener('click', (e) => {
    if (e.target === sourceModal) closeModal();
  });
}

function clearInput() {
  queryInput.value = '';
  queryInput.focus();
}

function stopGeneration() {
  if (currentAbortController) {
    currentAbortController.abort();
    currentAbortController = null;
    finalizeUIState(false);
    streamingText.innerHTML += '<p class="stream-interrupted"><em>[Generation stopped by user]</em></p>';
  }
}

function closeModal() {
  sourceModal.classList.add('hidden');
}

function openCitationModal(citationId) {
  const item = currentCitations.find((c) => c.id === Number(citationId));
  if (!item) return;

  modalTitle.textContent = item.title;
  modalDomain.textContent = item.domain;
  modalSnippet.textContent = item.snippet;
  modalLink.href = item.url;
  sourceModal.classList.remove('hidden');
}

function renderCitations(citations) {
  currentCitations = citations;
  if (!citations || citations.length === 0) {
    citationsContainer.classList.add('hidden');
    return;
  }

  citationsGrid.innerHTML = '';
  citations.forEach((item) => {
    const card = document.createElement('div');
    card.className = 'source-card';
    card.setAttribute('data-testid', `source-card-${item.id}`);
    card.innerHTML = `
      <span class="source-index">[${item.id}] ${item.domain}</span>
      <span class="source-title">${escapeHtml(item.title)}</span>
      <span class="source-domain">${item.snippet.slice(0, 75)}...</span>
    `;
    card.addEventListener('click', () => openCitationModal(item.id));
    citationsGrid.appendChild(card);
  });

  citationsContainer.classList.remove('hidden');
}

// Convert markdown buffer into safe, formatted HTML
function parseMarkdown(md) {
  let html = escapeHtml(md);

  // 1. Code blocks: ```lang ... ```
  html = html.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (match, lang, code) => {
    const cleanLang = lang || 'text';
    return `
      <div class="code-block-wrapper" data-testid="code-block">
        <div class="code-header">
          <span class="code-lang">${cleanLang}</span>
          <button type="button" class="copy-btn" data-testid="copy-code-btn" onclick="copyCode(this)">
            <span class="copy-icon">📋</span> Copy Code
          </button>
        </div>
        <pre class="code-block"><code class="language-${cleanLang}">${code}</code></pre>
      </div>
    `;
  });

  // 2. Headings: ### Title
  html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');

  // 3. Bold text: **text**
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

  // 4. Citation pills: [1], [2]
  html = html.replace(/\[(\d+)\]/g, (match, id) => {
    return `<button type="button" class="citation-chip" data-testid="citation-chip-${id}" data-id="${id}" onclick="openCitationModal(${id})">[${id}]</button>`;
  });

  // 5. Unordered list items: - Item
  html = html.replace(/^- (.*$)/gim, '<li>$1</li>');

  // 6. Numbered list items: 1. Item
  html = html.replace(/^\d+\. (.*$)/gim, '<p><strong>$&</strong></p>');

  // 7. Markdown Tables
  const lines = html.split('\n');
  let inTable = false;
  let tableHtml = '';
  const newLines = [];

  for (let line of lines) {
    if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
      if (!inTable) {
        inTable = true;
        tableHtml = '<table data-testid="markdown-table"><tbody>';
      }
      if (line.includes('---')) continue; // Skip delimiter row
      const cells = line.split('|').filter((_, i, arr) => i > 0 && i < arr.length - 1);
      const rowTag = tableHtml.includes('<th>') ? 'td' : 'th';
      tableHtml += '<tr>' + cells.map(c => `<${rowTag}>${c.trim()}</${rowTag}>`).join('') + '</tr>';
    } else {
      if (inTable) {
        tableHtml += '</tbody></table>';
        newLines.push(tableHtml);
        inTable = false;
        tableHtml = '';
      }
      newLines.push(line);
    }
  }
  if (inTable) {
    tableHtml += '</tbody></table>';
    newLines.push(tableHtml);
  }

  return newLines.join('\n');
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

window.copyCode = function (button) {
  const codeEl = button.closest('.code-block-wrapper').querySelector('code');
  if (codeEl) {
    // Unescape HTML entities when copying to clipboard
    const txt = codeEl.innerText || codeEl.textContent;
    navigator.clipboard.writeText(txt).then(() => {
      const originalText = button.innerHTML;
      button.classList.add('copied');
      button.innerHTML = '<span>✓</span> Copied!';
      setTimeout(() => {
        button.classList.remove('copied');
        button.innerHTML = originalText;
      }, 2000);
    });
  }
};

window.openCitationModal = openCitationModal;

function finalizeUIState(isStreaming) {
  if (isStreaming) {
    sendBtn.classList.add('hidden');
    stopBtn.classList.remove('hidden');
    queryInput.disabled = true;
  } else {
    sendBtn.classList.remove('hidden');
    stopBtn.classList.add('hidden');
    queryInput.disabled = false;
    loadingIndicator.classList.add('hidden');
  }
}

async function submitQuery() {
  const query = queryInput.value.trim();
  if (!query) return;

  // Reset UI
  emptyState.classList.add('hidden');
  errorBanner.classList.add('hidden');
  responseCard.classList.remove('hidden');
  userQueryDisplay.textContent = query;
  streamingText.innerHTML = '';
  rawMarkdownBuffer = '';
  citationsContainer.classList.add('hidden');
  thinkingAccordion.classList.add('hidden');
  thinkingContent.innerHTML = '';
  loadingIndicator.classList.remove('hidden');

  telemetryTtft.textContent = 'TTFT: ...';
  telemetrySpeed.textContent = 'Speed: ...';

  queryStartTime = performance.now();
  firstTokenTime = 0;
  tokenCount = 0;

  finalizeUIState(true);
  currentAbortController = new AbortController();

  try {
    const response = await fetch('/api/query', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
      signal: currentAbortController.signal
    });

    if (!response.ok) {
      const errorJson = await response.json().catch(() => ({}));
      throw new Error(errorJson.error || `Server responded with status ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const events = buffer.split('\n\n');
      buffer = events.pop(); // Keep trailing incomplete chunk

      for (let evtStr of events) {
        if (!evtStr.trim()) continue;
        const lines = evtStr.split('\n');
        let eventType = 'message';
        let dataStr = '';

        for (let line of lines) {
          if (line.startsWith('event: ')) eventType = line.replace('event: ', '').trim();
          if (line.startsWith('data: ')) dataStr = line.replace('data: ', '').trim();
        }

        if (!dataStr) continue;
        const payload = JSON.parse(dataStr);

        handleSseEvent(eventType, payload);
      }
    }

    finalizeUIState(false);
  } catch (err) {
    if (err.name === 'AbortError') return; // Handled by stopGeneration
    showError(err.message);
    finalizeUIState(false);
  }
}

function handleSseEvent(eventType, payload) {
  if (eventType === 'start') {
    loadingIndicator.classList.add('hidden');
  } else if (eventType === 'reasoning') {
    thinkingAccordion.classList.remove('hidden');
    thinkingTitle.textContent = `Reasoning trace (${((performance.now() - queryStartTime) / 1000).toFixed(1)}s)...`;
    thinkingContent.innerHTML += `<div>• ${escapeHtml(payload.text)}</div>`;
  } else if (eventType === 'token') {
    loadingIndicator.classList.add('hidden');

    if (!firstTokenTime) {
      firstTokenTime = performance.now();
      const ttftMs = Math.round(firstTokenTime - queryStartTime);
      telemetryTtft.textContent = `TTFT: ${ttftMs}ms`;
      thinkingTitle.textContent = `Thought process completed in ${((firstTokenTime - queryStartTime) / 1000).toFixed(1)}s`;
    }

    tokenCount++;
    const elapsedSec = (performance.now() - firstTokenTime) / 1000;
    if (elapsedSec > 0) {
      telemetrySpeed.textContent = `Speed: ${Math.round(tokenCount / elapsedSec)} t/s`;
    }

    rawMarkdownBuffer += payload.text;
    streamingText.innerHTML = parseMarkdown(rawMarkdownBuffer);
  } else if (eventType === 'citations') {
    renderCitations(payload.citations);
  } else if (eventType === 'done') {
    finalizeUIState(false);
  }
}

function showError(msg) {
  errorMessage.textContent = msg;
  errorBanner.classList.remove('hidden');
  loadingIndicator.classList.add('hidden');
}

// Start app on DOM load
window.addEventListener('DOMContentLoaded', initApp);
