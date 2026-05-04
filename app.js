// Все заметки
let notes = [];
let currentNoteId = null;

// Элементы DOM
const notesList = document.getElementById('notesList');
const noteTitle = document.getElementById('noteTitle');
const noteContent = document.getElementById('noteContent');
const saveBtn = document.getElementById('saveBtn');
const deleteBtn = document.getElementById('deleteBtn');
const newNoteBtn = document.getElementById('newNoteBtn');
const charCount = document.getElementById('charCount');
const toast = document.getElementById('toast');

// Показать уведомление
function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(function () {
        toast.classList.remove('show');
    }, 2000);
}

// Загрузить все заметки из localStorage
function loadNotes() {
    const saved = localStorage.getItem('notes');
    if (saved) {
        notes = JSON.parse(saved);
    } else {
        notes = [];
    }
    renderNotesList();
}

// Сохранить все заметки в localStorage
function saveNotesToStorage() {
    localStorage.setItem('notes', JSON.stringify(notes));
}

// Отобразить список заметок
function renderNotesList() {
    if (notes.length === 0) {
        notesList.innerHTML = '<div class="empty-message">Нет заметок. Создайте первую</div>';
        return;
    }

    notesList.innerHTML = '';
    notes.forEach(function (note) {
        const noteElement = document.createElement('div');
        noteElement.className = 'note-item';
        if (currentNoteId === note.id) {
            noteElement.classList.add('active');
        }

        const preview = note.content.substring(0, 50) + (note.content.length > 50 ? '...' : '');
        const date = new Date(note.updatedAt);
        const formattedDate = date.toLocaleDateString('ru-RU') + ' ' + date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

        noteElement.innerHTML = `
            <div class="note-item-title">${escapeHtml(note.title || 'Без заголовка')}</div>
            <div class="note-item-preview">${escapeHtml(preview) || 'Пустая заметка'}</div>
            <div class="note-item-date">${formattedDate}</div>
        `;

        noteElement.onclick = (function (id) {
            return function () { selectNote(id); };
        })(note.id);

        notesList.appendChild(noteElement);
    });
}

// Экранирование HTML
function escapeHtml(text) {
    if (!text) return '';
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Выбрать заметку для редактирования
function selectNote(id) {
    currentNoteId = id;
    const note = notes.find(function (n) { return n.id === id; });
    if (note) {
        noteTitle.value = note.title || '';
        noteContent.value = note.content || '';
        updateCharCount();
        renderNotesList();
    }
}

// Создать новую заметку
function newNote() {
    const newNote = {
        id: Date.now(),
        title: '',
        content: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    notes.unshift(newNote);
    saveNotesToStorage();
    selectNote(newNote.id);
    renderNotesList();
    noteTitle.focus();
    showToast('Новая заметка создана');
}

// Сохранить текущую заметку
function saveCurrentNote() {
    if (currentNoteId === null) {
        newNote();
    }

    const noteIndex = notes.findIndex(function (n) { return n.id === currentNoteId; });
    if (noteIndex !== -1) {
        notes[noteIndex].title = noteTitle.value;
        notes[noteIndex].content = noteContent.value;
        notes[noteIndex].updatedAt = new Date().toISOString();
        saveNotesToStorage();
        renderNotesList();
        showToast('Заметка сохранена');
    }
}

// Удалить текущую заметку
function deleteCurrentNote() {
    if (currentNoteId === null) {
        showToast('Нет заметки для удаления');
        return;
    }

    const noteIndex = notes.findIndex(function (n) { return n.id === currentNoteId; });
    if (noteIndex !== -1) {
        notes.splice(noteIndex, 1);
        saveNotesToStorage();

        if (notes.length > 0) {
            selectNote(notes[0].id);
        } else {
            currentNoteId = null;
            noteTitle.value = '';
            noteContent.value = '';
            updateCharCount();
            renderNotesList();
        }
        showToast('Заметка удалена');
    }
}

// Обновить счетчик символов
function updateCharCount() {
    var count = noteContent.value.length;
    charCount.textContent = count;
}

// Автосохранение при вводе
function autoSave() {
    if (currentNoteId !== null) {
        const noteIndex = notes.findIndex(function (n) { return n.id === currentNoteId; });
        if (noteIndex !== -1) {
            notes[noteIndex].title = noteTitle.value;
            notes[noteIndex].content = noteContent.value;
            notes[noteIndex].updatedAt = new Date().toISOString();
            saveNotesToStorage();
            renderNotesList();
        }
    }
    updateCharCount();
}

// Обработчики событий
saveBtn.addEventListener('click', saveCurrentNote);
deleteBtn.addEventListener('click', deleteCurrentNote);
newNoteBtn.addEventListener('click', newNote);
noteTitle.addEventListener('input', autoSave);
noteContent.addEventListener('input', autoSave);

// Инициализация
loadNotes();

// Если нет заметок, создать пустую область
if (notes.length === 0) {
    // Ничего не создаем, показываем пустой список
    currentNoteId = null;
} else {
    selectNote(notes[0].id);
}