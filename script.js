const notesList = document.getElementById('notesList');
const searchButton = document.getElementById('searchButton');
const searchInput = document.getElementById('searchInput');
const labelsMenu = document.getElementById('labelsList');
const popupOverlay = document.getElementById('popupOverlay');
const popupTitle = document.getElementById('popupTitle');
const popupSelect = document.getElementById('popupSelect');
const popupSaveButton = document.getElementById('popupSaveButton');
const popupForm = document.getElementById('popupForm');
const addNoteButton = document.getElementById('addNoteButton');
const popupCloseButton = document.getElementById('popupCloseButton');

let popupDeleteButtonElement = null;
let editingItem = null;
let maxId = 0;
let activeTag = 1;


const tags = [
    {
        id: 1,
        title: 'Все'
    },
    {
        id: 2,
        title: 'Идеи'
    },
    {
        id: 3,
        title: 'Личное'
    },
    {
        id: 4,
        title: 'Работа'
    }
]


const notes = initData();


function createNote(note) {
    const element = document.createElement('div');
    element.classList.add('notesContainerItem');

    const title = document.createElement('span');
    title.classList.add('noteTitle');
    title.innerText = note.title;

    const date = document.createElement('span');
    date.classList.add('noteDate');
    date.innerText = new Date().toDateString();

    const tag = document.createElement('span');
    tag.classList.add('noteTag');

    const foundTag = tags.find(function (item) {
        return item.id === note.tag;
    });
    tag.innerText = foundTag ? foundTag.title : 'Без тега';

    element.appendChild(title);
    element.appendChild(date);
    element.appendChild(tag);

    element.addEventListener('click', function () {
        editingItem = note;
        openModal();
    });

    return element;
}


function createTag(tag) {
    const element = document.createElement('ul');
    element.classList.add('labelsButton');
    element.innerText = tag.title;

    element.addEventListener('click', function () {
        activeTag = tag.id;
        render();
    });

    return element;
}


function renderMenu() {
    labelsMenu.innerHTML = '';
    for (let i = 0; i < tags.length; i++) {
        const tagElement = createTag(tags[i]);
        labelsMenu.appendChild(tagElement);
    }
}


function NotesFilter() {
    const searchText = searchInput.value.trim().toLowerCase();
    const filtered = [];

    for (let i = 0; i < notes.length; i++) {
        const note = notes[i];
        if (note.title.toLowerCase().startsWith(searchText)) {
            filtered.push(note);
        }
    }

    return filtered;
}


function render() {
    notesList.innerHTML = '';
    let filteredNotes = NotesFilter();

    if (activeTag !== 1) {
        filteredNotes = filteredNotes.filter(function (note) {
            return note.tag === activeTag;
        });
    }

    if (filteredNotes.length === 0) {
        notesList.innerText = 'Пусто';
        return;
    }

    for (let i = 0; i < filteredNotes.length; i++) {
        const noteElement = createNote(filteredNotes[i]);
        notesList.appendChild(noteElement);
    }
}



function openModal() {
    popupOverlay.classList.add('overlayVisible');
    popupTitle.value = editingItem ? editingItem.title : '';
    popupSelect.innerHTML = '';

    for (let i = 0; i < tags.length; i++) {
        const option = document.createElement('option');
        option.value = tags[i].id;
        option.innerText = tags[i].title;
        popupSelect.appendChild(option);
    }

    if (editingItem && editingItem.id) {
        popupDeleteButtonElement = document.createElement('button');
        popupDeleteButtonElement.classList.add('popupDeleteButton');
        popupDeleteButtonElement.innerText = 'Удалить';

        popupDeleteButtonElement.addEventListener('click', function (e) {
            e.preventDefault();
            onDelete(editingItem.id);
        });

        popupForm.appendChild(popupDeleteButtonElement);
    }
}


function closeModal() {
    popupOverlay.classList.remove('overlayVisible');
    popupSelect.innerHTML = '';
    popupTitle.value = '';
    editingItem = null;

    if (popupDeleteButtonElement) {
        popupDeleteButtonElement.remove();
        popupDeleteButtonElement = null;
    }
}


function initData() {
    const rawData = localStorage.getItem('data');
    if (rawData === null) {
        return [];
    } else {
        return JSON.parse(rawData);
    }
}

function saveToLocal() {
    localStorage.setItem('data', JSON.stringify(notes));
}

function getMaxId() {
    let max = 0;
    for (let i = 0; i < notes.length; i++) {
        if (notes[i].id > max) {
            max = notes[i].id;
        }
    }
    return max;
}


function save() {
    if (!editingItem.id) {
        const newNote = {
            id: ++maxId,
            title: popupTitle.value,
            tag: +popupSelect.value,
            updatedAt: new Date().toDateString()
        };
        notes.unshift(newNote);
    } else {
        for (let i = 0; i < notes.length; i++) {
            if (notes[i].id === editingItem.id) {
                notes[i].title = popupTitle.value;
                notes[i].tag = +popupSelect.value;
                notes[i].updatedAt = new Date().toDateString();
            }
        }
    }

    saveToLocal();
    render();
    closeModal();
}


function onDelete(id) {
    for (let i = 0; i < notes.length; i++) {
        if (notes[i].id === id) {
            notes.splice(i, 1);
            break;
        }
    }
    saveToLocal();
    render();
    closeModal();
}


function init() {
    maxId = getMaxId();
    renderMenu();
    render();

    searchButton.addEventListener('click', render);

    addNoteButton.addEventListener('click', function () {
        editingItem = {
            id: null,
            title: '',
            tag: 1,
            updatedAt: new Date().toDateString()
        };
        openModal();
    });

    popupCloseButton.addEventListener('click', closeModal);

    popupSaveButton.addEventListener('click', function (e) {
        e.preventDefault();
        save();
    });
}

init();