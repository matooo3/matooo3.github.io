'use strict';

const storageKey = 'matze-card-manager-v1';
const list = document.getElementById('card-list');
const addButton = document.getElementById('new-card-button');
const clearButton = document.getElementById('clear-LS');
const statusMessage = document.getElementById('card-status');
let cards = [];
let savedValue = null;
let legacyList = null;

function cardImage(value) {
    // The old app compressed photos to JPEG. Only accept embedded raster data.
    return typeof value === 'string' && /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value) ? value : '';
}

function readLegacyCards() {
    const source = localStorage.getItem('userData');
    if (!source?.startsWith('<ul id="card-list">')) return [];

    // A template's contents stay inert. Read the original fields only, never
    // attach any of the saved elements or attributes to the live document.
    const template = document.createElement('template');
    template.innerHTML = source;
    const savedList = template.content.firstElementChild;
    const sections = savedList.querySelectorAll(':scope > li > .sectionDiv[id]');
    // The old delete button left empty list items. Preserve unfamiliar records
    // instead of overwriting them with a partial migration.
    const entries = Array.from(savedList.children).filter(item => item.childElementCount || item.textContent.trim());
    if (!source.trimEnd().endsWith('</ul>') || template.content.childElementCount !== 1 ||
        entries.length !== sections.length || entries.some((item, index) => item.firstElementChild !== sections[index] || item.childElementCount !== 1)) {
        throw new Error('Incomplete saved card list');
    }
    legacyList = source;
    return Array.from(sections, section => {
        const name = section.id;
        const image = cardImage(section.querySelector(':scope > img')?.getAttribute('src'))
            || cardImage(localStorage.getItem('src:' + name));
        return { name, image };
    });
}

function loadCards() {
    savedValue = localStorage.getItem(storageKey);
    if (savedValue === null) return readLegacyCards();
    const records = JSON.parse(savedValue);
    if (!Array.isArray(records) || !records.every(card => typeof card?.name === 'string')) {
        throw new Error('Invalid card data');
    }
    return records.map(card => ({ name: card.name, image: cardImage(card.image) }));
}

function removeLegacyCopies() {
    if (legacyList === null || localStorage.getItem('userData') !== legacyList) return;
    for (const { name, image } of cards) {
        if (image && localStorage.getItem('src:' + name) === image) {
            localStorage.removeItem('src:' + name);
        }
        if (localStorage.getItem('name:' + name) === name) {
            localStorage.removeItem('name:' + name);
        }
    }
    localStorage.removeItem('userData');
    legacyList = null;
}

function saveCards(next) {
    try {
        const legacyChanged = legacyList !== null && localStorage.getItem('userData') !== legacyList;
        if (legacyChanged || localStorage.getItem(storageKey) !== savedValue) {
            statusMessage.textContent = 'Karten in einem anderen Tab geändert. Bitte neu laden.';
            return;
        }
        // Keep the previous list and all legacy fields if storage is full.
        const value = JSON.stringify(next);
        localStorage.setItem(storageKey, value);
        savedValue = value;
    } catch {
        statusMessage.textContent = 'Speichern fehlgeschlagen. Bitte den Browserspeicher prüfen.';
        return;
    }
    statusMessage.textContent = '';
    try {
        removeLegacyCopies();
    } catch {
        statusMessage.textContent = 'Karten gespeichert. Alte Kopien konnten nicht entfernt werden.';
    }
    cards = next;
    renderCards();
}

function appendCard() {
    const item = document.createElement('li');
    const section = document.createElement('div');
    section.className = 'sectionDiv';
    item.append(section);
    list.append(item);
    return section;
}

function renderCards() {
    list.replaceChildren();
    addButton.disabled = false;
    clearButton.disabled = cards.length === 0;
    cards.forEach((card, index) => {
        const section = appendCard();
        const label = document.createElement('div');
        label.textContent = card.name;
        section.append(label);
        if (card.image) {
            const image = document.createElement('img');
            image.src = card.image;
            image.width = 256;
            image.alt = card.name;
            section.append(image);
        }
        const remove = document.createElement('button');
        remove.textContent = 'x';
        remove.className = 'deleteButton';
        remove.setAttribute('aria-label', 'Karte löschen: ' + card.name);
        remove.addEventListener('click', () => saveCards(cards.filter((_, i) => i !== index)));
        section.append(remove);
    });
}

async function compressPhoto(file) {
    if (!/^image\/(?:jpeg|png|webp|gif|bmp|avif|heic|heif)$/.test(file.type)) {
        throw new Error('Unsupported image type');
    }
    const image = new Image();
    const url = URL.createObjectURL(file);
    try {
        image.src = url;
        await image.decode();
        const scale = Math.min(1, 300 / image.naturalWidth, 300 / image.naturalHeight);
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL('image/jpeg', 0.8);
    } finally {
        URL.revokeObjectURL(url);
    }
}

addButton.addEventListener('click', () => {
    addButton.disabled = true;
    clearButton.disabled = true;
    list.querySelectorAll('.deleteButton').forEach(button => { button.disabled = true; });
    const section = appendCard();
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.placeholder = 'Kartenname';
    nameInput.setAttribute('aria-label', 'Kartenname');
    nameInput.className = 'sectionIdInput';
    const label = document.createElement('label');
    label.className = 'imageInputLabel';
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.setAttribute('aria-label', 'Kartenbild auswählen');
    fileInput.accept = 'image/*';
    fileInput.id = 'imageInput';
    fileInput.className = 'imageInput';
    label.append(fileInput);
    const saveButton = document.createElement('button');
    saveButton.id = 'saveButton';
    saveButton.textContent = 'Speichern';
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'deleteButton';
    cancel.textContent = 'x';
    cancel.setAttribute('aria-label', 'Abbrechen');
    cancel.addEventListener('click', () => {
        statusMessage.textContent = '';
        renderCards();
    });
    section.append(nameInput, label, saveButton, cancel);
    nameInput.focus();

    saveButton.addEventListener('click', async () => {
        const file = fileInput.files[0];
        const name = nameInput.value.trim();
        if (!name && !file) {
            statusMessage.textContent = 'Bitte einen Namen oder ein Bild angeben.';
            return;
        }
        saveButton.disabled = true;
        try {
            const image = file ? await compressPhoto(file) : '';
            if (section.isConnected) saveCards([...cards, { name, image }]);
        } catch {
            if (section.isConnected) statusMessage.textContent = 'Bild konnte nicht geladen werden. Bitte ein anderes Bild wählen.';
        } finally {
            saveButton.disabled = false;
        }
    });
});

clearButton.addEventListener('click', () => {
    if (confirm('Alle gespeicherten Karten löschen?')) saveCards([]);
});

try {
    cards = loadCards();
    renderCards();
} catch {
    addButton.disabled = true;
    clearButton.disabled = true;
    statusMessage.textContent = 'Karten konnten nicht geladen werden. Bitte den Browserspeicher prüfen.';
}
