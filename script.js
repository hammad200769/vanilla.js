let documents = [
  { id: 1, title: "Nature Exploration", content: "This is a beautiful thing. I would love to go there and explore more." },
  { id: 2, title: "Health Condition", content: "The condition is worsening day by day. We should take extra care from now onwards." },
  { id: 3, title: "Coding Experience", content: "They loved the new code editor. It had everything they expected. They couldn't have asked for more." },
  { id: 4, title: "Travel Diaries", content: "I would love to visit Switzerland one day and explore its mountains." },
  { id: 5, title: "Daily Routine", content: "Love yourself first and everything else falls into line." }
];

let filteredDocs = [...documents];
let currentPage = 1;
let itemsPerPage = 3;
let searchTerm = "";
let debounceTimer;
let editingDocId = null;

const searchInput = document.getElementById("searchInput");
const clearSearchBtn = document.getElementById("clearSearch");
const documentsContainer = document.getElementById("documentsContainer");
const pagination = document.getElementById("pagination");
const caseSensitiveCheckbox = document.getElementById("caseSensitive");
const highlightColorPicker = document.getElementById("highlightColor");
const addDocBtn = document.getElementById("addDocBtn");
const itemsPerPageSelect = document.getElementById("itemsPerPage");

const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modalTitle");
const docTitle = document.getElementById("docTitle");
const docContent = document.getElementById("docContent");
const saveDoc = document.getElementById("saveDoc");
const cancelDoc = document.getElementById("cancelDoc");

searchInput.addEventListener("input", () => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    searchTerm = searchInput.value.trim();
    filterDocuments();
  }, 300);
});

clearSearchBtn.addEventListener("click", () => {
  searchInput.value = "";
  searchTerm = "";
  filterDocuments();
});

itemsPerPageSelect.addEventListener("change", () => {
  itemsPerPage = parseInt(itemsPerPageSelect.value);
  currentPage = 1;
  renderDocuments();
});

function filterDocuments() {
  const caseSensitive = caseSensitiveCheckbox.checked;
  filteredDocs = documents.filter(doc => {
    const titleMatch = caseSensitive
      ? doc.title.includes(searchTerm)
      : doc.title.toLowerCase().includes(searchTerm.toLowerCase());
    const contentMatch = caseSensitive
      ? doc.content.includes(searchTerm)
      : doc.content.toLowerCase().includes(searchTerm.toLowerCase());
    return titleMatch || contentMatch;
  });
  currentPage = 1;
  renderDocuments();
}

function highlightText(text) {
  if (!searchTerm) return text;
  const color = highlightColorPicker.value;
  const flags = caseSensitiveCheckbox.checked ? "g" : "gi";
  const regex = new RegExp(searchTerm, flags);
  return text.replace(regex, match => `<span class="highlight" style="background:${color}">${match}</span>`);
}

function renderDocuments() {
  documentsContainer.innerHTML = "";
  const start = (currentPage - 1) * itemsPerPage;
  const paginatedDocs = filteredDocs.slice(start, start + itemsPerPage);

  paginatedDocs.forEach(doc => {
    const div = document.createElement("div");
    div.className = "document";
    div.innerHTML = `
      <div class="document-title">${highlightText(doc.title)}</div>
      <div class="document-content">${highlightText(doc.content)}</div>
      <div class="actions">
        <button onclick="editDocument(${doc.id})">Edit</button>
        <button onclick="deleteDocument(${doc.id})">Delete</button>
      </div>
    `;
    documentsContainer.appendChild(div);
  });

  renderPagination();
}

function renderPagination() {
  pagination.innerHTML = "";
  const totalPages = Math.ceil(filteredDocs.length / itemsPerPage);
  for (let i = 1; i <= totalPages; i++) {
    const btn = document.createElement("button");
    btn.textContent = i;
    btn.className = "pagination-btn" + (i === currentPage ? " active" : "");
    btn.addEventListener("click", () => {
      currentPage = i;
      renderDocuments();
    });
    pagination.appendChild(btn);
  }
}

addDocBtn.addEventListener("click", () => openModal());
cancelDoc.addEventListener("click", closeModal);
saveDoc.addEventListener("click", saveDocument);

function openModal(editDoc = null) {
  modal.style.display = "flex";
  if (editDoc) {
    modalTitle.textContent = "Edit Document";
    docTitle.value = editDoc.title;
    docContent.value = editDoc.content;
    editingDocId = editDoc.id;
  } else {
    modalTitle.textContent = "Add Document";
    docTitle.value = "";
    docContent.value = "";
    editingDocId = null;
  }
}

function closeModal() {
  modal.style.display = "none";
}

function saveDocument() {
  const title = docTitle.value.trim();
  const content = docContent.value.trim();
  if (!title || !content) return alert("Both fields are required!");

  if (editingDocId) {
    const index = documents.findIndex(d => d.id === editingDocId);
    documents[index] = { id: editingDocId, title, content };
  } else {
    const newDoc = { id: Date.now(), title, content };
    documents.push(newDoc);
  }
  closeModal();
  filterDocuments();
}

window.editDocument = function(id) {
  const doc = documents.find(d => d.id === id);
  openModal(doc);
};

window.deleteDocument = function(id) {
  if (confirm("Are you sure you want to delete this document?")) {
    documents = documents.filter(d => d.id !== id);
    filterDocuments();
  }
};

filterDocuments();