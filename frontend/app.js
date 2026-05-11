// RAG Search Application - Frontend Logic
// Material 3 Design with Google Sans

const API_BASE = window.location.origin;

// ═══════════════════════════════════════════════════════════════════
// State Management
// ═══════════════════════════════════════════════════════════════════

const state = {
  currentTab: 'search',
  searchMode: 'ask', // 'ask' or 'search'
  theme: localStorage.getItem('theme') || 'light',
  documents: [],
};

// ═══════════════════════════════════════════════════════════════════
// Initialization
// ═══════════════════════════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initNavigation();
  initSearch();
  initUpload();
  initDocuments();
  loadDocuments();
});

// ═══════════════════════════════════════════════════════════════════
// Theme Management
// ═══════════════════════════════════════════════════════════════════

function initTheme() {
  document.body.classList.toggle('theme-dark', state.theme === 'dark');
  updateThemeButton();

  document.getElementById('themeToggle').addEventListener('click', () => {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    localStorage.setItem('theme', state.theme);
    document.body.classList.toggle('theme-dark', state.theme === 'dark');
    updateThemeButton();
  });
}

function updateThemeButton() {
  const icon = document.getElementById('themeIcon');
  const label = document.getElementById('themeLabel');
  if (state.theme === 'dark') {
    icon.textContent = 'light_mode';
    label.textContent = 'Light mode';
  } else {
    icon.textContent = 'dark_mode';
    label.textContent = 'Dark mode';
  }
}

// ═══════════════════════════════════════════════════════════════════
// Navigation
// ═══════════════════════════════════════════════════════════════════

function initNavigation() {
  const navItems = document.querySelectorAll('.nav-item[data-tab]');
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const tab = item.dataset.tab;
      switchTab(tab);
    });
  });
}

function switchTab(tabName) {
  state.currentTab = tabName;

  // Update nav items
  document.querySelectorAll('.nav-item[data-tab]').forEach(item => {
    item.classList.toggle('active', item.dataset.tab === tabName);
  });

  // Update tab panels
  document.querySelectorAll('.tab-panel').forEach(panel => {
    panel.classList.toggle('active', panel.id === `tab-${tabName}`);
  });

  // Refresh documents when switching to documents tab
  if (tabName === 'documents') {
    loadDocuments();
  }
}

// ═══════════════════════════════════════════════════════════════════
// Search Functionality
// ═══════════════════════════════════════════════════════════════════

function initSearch() {
  const queryInput = document.getElementById('queryInput');
  const sendBtn = document.getElementById('sendBtn');
  const charCount = document.getElementById('charCount');
  const modeAsk = document.getElementById('modeAsk');
  const modeSearch = document.getElementById('modeSearch');

  // Auto-resize textarea
  queryInput.addEventListener('input', () => {
    queryInput.style.height = 'auto';
    queryInput.style.height = queryInput.scrollHeight + 'px';
    charCount.textContent = queryInput.value.length;
  });

  // Enter to search, Shift+Enter for new line
  queryInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      performSearch();
    }
  });

  sendBtn.addEventListener('click', performSearch);

  // Mode toggle
  modeAsk.addEventListener('click', () => {
    state.searchMode = 'ask';
    modeAsk.classList.add('active');
    modeSearch.classList.remove('active');
  });

  modeSearch.addEventListener('click', () => {
    state.searchMode = 'search';
    modeSearch.classList.add('active');
    modeAsk.classList.remove('active');
  });
}

async function performSearch() {
  const queryInput = document.getElementById('queryInput');
  const query = queryInput.value.trim();

  if (!query) {
    showToast('Please enter a search query', 'error');
    return;
  }

  const resultsArea = document.getElementById('resultsArea');
  const emptyState = document.getElementById('emptyState');

  // Hide empty state
  if (emptyState) emptyState.style.display = 'none';

  // Show loading
  const loadingCard = createLoadingCard();
  resultsArea.appendChild(loadingCard);

  try {
    const endpoint = state.searchMode === 'ask' ? '/ask' : '/search';
    const response = await fetch(`${API_BASE}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, top_k: 5 }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Search failed');
    }

    const data = await response.json();
    loadingCard.remove();

    if (state.searchMode === 'ask') {
      displayAnswer(data, query);
    } else {
      displaySearchResults(data.results, query);
    }

    // Clear input
    queryInput.value = '';
    queryInput.style.height = 'auto';
    document.getElementById('charCount').textContent = '0';

  } catch (error) {
    loadingCard.remove();
    showToast(error.message, 'error');
    console.error('Search error:', error);
  }
}

function createLoadingCard() {
  const card = document.createElement('div');
  card.className = 'result-card';
  card.innerHTML = `
    <div class="loading-state">
      <div class="spinner"></div>
      <span>Searching...</span>
    </div>
  `;
  return card;
}

function displayAnswer(data, query) {
  const resultsArea = document.getElementById('resultsArea');
  
  const card = document.createElement('div');
  card.className = 'result-card';
  
  let sourcesHtml = '';
  if (data.sources && data.sources.length > 0) {
    const uniqueSources = [...new Set(data.sources.map(s => s.source))];
    sourcesHtml = `
      <div class="sources-section">
        <div class="sources-title">
          <span class="material-symbols-rounded" style="font-size:16px;vertical-align:middle">description</span>
          Sources
        </div>
        <div>
          ${uniqueSources.map(source => `
            <span class="source-chip">
              <span class="material-symbols-rounded" style="font-size:14px">article</span>
              ${source}
            </span>
          `).join('')}
        </div>
      </div>
    `;
  }

  card.innerHTML = `
    <div class="result-header">
      <span class="material-symbols-rounded">auto_awesome</span>
      <strong>AI Answer</strong>
    </div>
    <div class="result-content">${escapeHtml(data.answer)}</div>
    ${sourcesHtml}
  `;

  resultsArea.appendChild(card);
}

function displaySearchResults(results, query) {
  const resultsArea = document.getElementById('resultsArea');

  if (results.length === 0) {
    const card = document.createElement('div');
    card.className = 'result-card';
    card.innerHTML = `
      <div class="result-header">
        <span class="material-symbols-rounded">search_off</span>
        <strong>No results found</strong>
      </div>
      <div class="result-content">No matching documents found for your query.</div>
    `;
    resultsArea.appendChild(card);
    return;
  }

  results.forEach((result, index) => {
    const card = document.createElement('div');
    card.className = 'result-card';
    card.innerHTML = `
      <div class="result-header">
        <span class="material-symbols-rounded">description</span>
        <strong>Result ${index + 1}</strong>
        <span style="margin-left:auto;font-size:13px;color:var(--md-sys-color-on-surface-variant)">
          Score: ${result.score.toFixed(3)}
        </span>
      </div>
      <div class="result-content">${escapeHtml(result.content)}</div>
      <div class="sources-section">
        <span class="source-chip">
          <span class="material-symbols-rounded" style="font-size:14px">article</span>
          ${result.source}${result.page ? ` (Page ${result.page})` : ''}
        </span>
      </div>
    `;
    resultsArea.appendChild(card);
  });
}

// ═══════════════════════════════════════════════════════════════════
// Document Management
// ═══════════════════════════════════════════════════════════════════

function initDocuments() {
  document.getElementById('refreshDocs').addEventListener('click', loadDocuments);
  document.getElementById('clearIndex').addEventListener('click', confirmClearIndex);
}

async function loadDocuments() {
  const docsGrid = document.getElementById('docsGrid');
  const docsLoading = document.getElementById('docsLoading');
  const docsEmpty = document.getElementById('docsEmpty');

  docsLoading.style.display = 'flex';
  docsEmpty.style.display = 'none';
  docsGrid.querySelectorAll('.doc-card').forEach(card => card.remove());

  try {
    const response = await fetch(`${API_BASE}/documents`);
    if (!response.ok) throw new Error('Failed to load documents');

    const data = await response.json();
    state.documents = data.documents;

    docsLoading.style.display = 'none';

    if (state.documents.length === 0) {
      docsEmpty.style.display = 'block';
    } else {
      state.documents.forEach(doc => {
        const card = createDocCard(doc);
        docsGrid.appendChild(card);
      });
    }
  } catch (error) {
    docsLoading.style.display = 'none';
    showToast('Failed to load documents', 'error');
    console.error('Load documents error:', error);
  }
}

function createDocCard(doc) {
  const card = document.createElement('div');
  card.className = 'doc-card';
  card.innerHTML = `
    <div class="doc-icon">
      <span class="material-symbols-rounded">description</span>
    </div>
    <div class="doc-name">${escapeHtml(doc.filename)}</div>
    <div class="doc-meta">
      ${doc.chunks} chunks • ${doc.pages} pages
    </div>
  `;
  return card;
}

function confirmClearIndex() {
  showDialog(
    'Clear Index',
    'Are you sure you want to clear the entire index? This will remove all indexed documents and cannot be undone.',
    async () => {
      try {
        const response = await fetch(`${API_BASE}/index`, { method: 'DELETE' });
        if (!response.ok) throw new Error('Failed to clear index');

        showToast('Index cleared successfully', 'success');
        loadDocuments();
        
        // Clear search results
        const resultsArea = document.getElementById('resultsArea');
        resultsArea.innerHTML = `
          <div class="empty-state" id="emptyState">
            <div class="empty-icon">
              <span class="material-symbols-rounded">travel_explore</span>
            </div>
            <h3>Ready to explore your documents</h3>
            <p>Upload documents and ask questions to get AI-powered answers grounded in your content.</p>
          </div>
        `;
      } catch (error) {
        showToast('Failed to clear index', 'error');
        console.error('Clear index error:', error);
      }
    }
  );
}

// ═══════════════════════════════════════════════════════════════════
// Upload Functionality
// ═══════════════════════════════════════════════════════════════════

function initUpload() {
  const uploadZone = document.getElementById('uploadZone');
  const fileInput = document.getElementById('fileInput');
  const browseBtn = document.getElementById('browseBtn');

  // Click to browse
  uploadZone.addEventListener('click', () => fileInput.click());
  browseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    fileInput.click();
  });

  // File selection
  fileInput.addEventListener('change', (e) => {
    handleFiles(Array.from(e.target.files));
    fileInput.value = ''; // Reset
  });

  // Drag and drop
  uploadZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadZone.classList.add('drag-over');
  });

  uploadZone.addEventListener('dragleave', () => {
    uploadZone.classList.remove('drag-over');
  });

  uploadZone.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadZone.classList.remove('drag-over');
    handleFiles(Array.from(e.dataTransfer.files));
  });
}

function handleFiles(files) {
  const validTypes = ['.pdf', '.txt', '.md'];
  const maxSize = 50 * 1024 * 1024; // 50 MB

  files.forEach(file => {
    const ext = '.' + file.name.split('.').pop().toLowerCase();
    
    if (!validTypes.includes(ext)) {
      showToast(`${file.name}: Unsupported file type`, 'error');
      return;
    }

    if (file.size > maxSize) {
      showToast(`${file.name}: File too large (max 50 MB)`, 'error');
      return;
    }

    uploadFile(file);
  });
}

async function uploadFile(file) {
  const uploadQueue = document.getElementById('uploadQueue');
  const uploadItem = createUploadItem(file);
  uploadQueue.appendChild(uploadItem);

  const progressFill = uploadItem.querySelector('.progress-fill');
  const statusEl = uploadItem.querySelector('.upload-item-status');

  try {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE}/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Upload failed');
    }

    const data = await response.json();
    
    progressFill.style.width = '100%';
    statusEl.textContent = `✓ Indexed: ${data.document.chunks} chunks`;
    uploadItem.style.borderLeft = '4px solid #1e8e3e';

    showToast(`${file.name} uploaded successfully`, 'success');

    // Refresh documents list
    if (state.currentTab === 'documents') {
      loadDocuments();
    }

    // Remove upload item after delay
    setTimeout(() => {
      uploadItem.style.opacity = '0';
      setTimeout(() => uploadItem.remove(), 300);
    }, 3000);

  } catch (error) {
    progressFill.style.width = '100%';
    progressFill.style.background = 'var(--md-sys-color-error)';
    statusEl.textContent = `✗ ${error.message}`;
    uploadItem.style.borderLeft = '4px solid var(--md-sys-color-error)';
    showToast(`Failed to upload ${file.name}`, 'error');
    console.error('Upload error:', error);
  }
}

function createUploadItem(file) {
  const item = document.createElement('div');
  item.className = 'upload-item';
  item.style.transition = 'opacity 0.3s';
  
  const icon = file.name.endsWith('.pdf') ? 'picture_as_pdf' : 'description';
  
  item.innerHTML = `
    <div class="upload-item-icon">
      <span class="material-symbols-rounded">${icon}</span>
    </div>
    <div class="upload-item-info">
      <div class="upload-item-name">${escapeHtml(file.name)}</div>
      <div class="upload-item-status">Uploading...</div>
      <div class="progress-bar">
        <div class="progress-fill" style="width: 30%"></div>
      </div>
    </div>
  `;
  
  return item;
}

// ═══════════════════════════════════════════════════════════════════
// UI Utilities
// ═══════════════════════════════════════════════════════════════════

function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  const icon = type === 'error' ? 'error' : type === 'success' ? 'check_circle' : 'info';
  
  toast.innerHTML = `
    <span class="material-symbols-rounded">${icon}</span>
    <span>${escapeHtml(message)}</span>
  `;
  
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

function showDialog(title, body, onConfirm) {
  const overlay = document.getElementById('dialogOverlay');
  const dialogTitle = document.getElementById('dialogTitle');
  const dialogBody = document.getElementById('dialogBody');
  const confirmBtn = document.getElementById('dialogConfirm');
  const cancelBtn = document.getElementById('dialogCancel');

  dialogTitle.textContent = title;
  dialogBody.textContent = body;
  overlay.style.display = 'flex';

  const handleConfirm = () => {
    overlay.style.display = 'none';
    onConfirm();
    cleanup();
  };

  const handleCancel = () => {
    overlay.style.display = 'none';
    cleanup();
  };

  const cleanup = () => {
    confirmBtn.removeEventListener('click', handleConfirm);
    cancelBtn.removeEventListener('click', handleCancel);
    overlay.removeEventListener('click', handleOverlayClick);
  };

  const handleOverlayClick = (e) => {
    if (e.target === overlay) handleCancel();
  };

  confirmBtn.addEventListener('click', handleConfirm);
  cancelBtn.addEventListener('click', handleCancel);
  overlay.addEventListener('click', handleOverlayClick);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
