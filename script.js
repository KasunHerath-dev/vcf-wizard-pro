/**
 * VCF Wizard Pro — script.js
 * -------------------------------------------------------
 * Author:  Kasun Herath (https://github.com/KasunHerath-dev)
 * License: MIT
 * -------------------------------------------------------
 * Handles:
 *  - Excel file parsing via SheetJS
 *  - Dynamic mapping UI (positional column/row mapping)
 *  - VCF (vCard 3.0) generation and download
 */

// ─── Application State ────────────────────────────────────────────────────────
let workbook = null;   // SheetJS workbook object
let sheetData = null;   // 2D array (array of arrays) from the first sheet
let currentMode = 'column'; // 'column' | 'row'

// ─── DOM References ───────────────────────────────────────────────────────────
const fileInput = document.getElementById('file-input');
const fileNameDisplay = document.getElementById('file-name');
const optionsSection = document.getElementById('options-section');
const mappingContainer = document.getElementById('mapping-container');
const dropZone = document.getElementById('drop-zone');

// ─── VCF Field Definitions ────────────────────────────────────────────────────
/** Ordered list of supported vCard fields shown in the mapping dropdowns. */
const vcfFields = [
    { value: '', label: '-- Ignore/Skip --' },
    { value: 'FN', label: 'Contact Name (Mandatory)' },
    { value: 'TEL_CELL', label: 'Phone (Mobile) (Mandatory)' },
    { value: 'TEL_WORK', label: 'Phone (Work)' },
    { value: 'TEL_HOME', label: 'Phone (Home)' },
    { value: 'EMAIL', label: 'Email Address' },
    { value: 'ORG', label: 'Company' },
    { value: 'TITLE', label: 'Job Title' },
    { value: 'NOTE', label: 'Notes' },
    { value: 'BDAY', label: 'Birthday (YYYY-MM-DD)' },
    { value: 'ADR', label: 'Address' },
    { value: 'PHOTO', label: 'Profile Picture (URL)' }
];

// ─── Initialization ───────────────────────────────────────────────────────────
function init() {
    renderMappingRows(3);
    // Lock the config panel until a file is loaded
    optionsSection.classList.add('locked');
}

// ─── File Handling ────────────────────────────────────────────────────────────
if (fileInput) fileInput.addEventListener('change', handleFile);

if (dropZone) {
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
    });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        if (e.dataTransfer.files.length) {
            fileInput.files = e.dataTransfer.files;
            handleFile({ target: fileInput });
        }
    });
}

/**
 * Reads the selected Excel file using SheetJS and populates sheetData.
 * Unlocks the configuration panel on success.
 * @param {Event} e - The file input change event.
 */
async function handleFile(e) {
    const file = e.target.files[0];
    if (!file) return;

    fileNameDisplay.textContent = `✓ ${file.name}`;

    const data = await file.arrayBuffer();
    workbook = XLSX.read(data);

    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];

    // Parse as array of arrays for flexible row/column access
    sheetData = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });

    if (!sheetData || sheetData.length === 0) {
        alert('The selected file appears to be empty.');
        return;
    }

    // Unlock the right panel
    optionsSection.classList.remove('locked');
    updatePreviewData();
}

// ─── Parsing Mode ─────────────────────────────────────────────────────────────
/**
 * Switches between column-wise and row-wise parsing modes.
 * @param {'column'|'row'} mode
 */
function setMode(mode) {
    currentMode = mode;

    document.getElementById('mode-col').className = `toggle-option ${mode === 'column' ? 'active' : ''}`;
    document.getElementById('mode-row').className = `toggle-option ${mode === 'row' ? 'active' : ''}`;

    refreshMappingLabels();
    updatePreviewData();
}

// ─── Mapping UI ───────────────────────────────────────────────────────────────
/**
 * Renders N mapping rows, preserving any existing dropdown selections.
 * @param {number} count - Number of rows to render.
 */
function renderMappingRows(count) {
    const existing = [];
    document.querySelectorAll('.field-select').forEach(sel => existing.push(sel.value));
    mappingContainer.innerHTML = '';
    for (let i = 0; i < count; i++) addMappingRowUI(i, existing[i]);
}

/** Appends a single new mapping row at the end of the list. */
function addSingleRow() {
    const currentCount = document.querySelectorAll('.mapping-row').length;
    addMappingRowUI(currentCount, '');
}

/**
 * Builds and appends a single mapping row to the DOM.
 * Layout: [ Field Type Dropdown ] [ Column/Row Label ] [ Data Preview ] [ × ]
 *
 * @param {number} index      - Zero-based position index.
 * @param {string} savedValue - Previously selected field value to restore.
 */
function addMappingRowUI(index, savedValue) {
    const div = document.createElement('div');
    div.className = 'mapping-row';
    div.dataset.index = index;

    // Dropdown: VCF field type selector
    const select = document.createElement('select');
    select.className = 'field-select';
    vcfFields.forEach(f => {
        const opt = document.createElement('option');
        opt.value = f.value;
        opt.textContent = f.label;
        if (f.value === savedValue) opt.selected = true;
        select.appendChild(opt);
    });

    // Label: "Column N" or "Row N"
    const prefix = currentMode === 'column' ? 'Column' : 'Row';
    const label = document.createElement('div');
    label.className = 'row-label';
    label.textContent = `${prefix} ${index + 1}`;

    // Preview: shows a sample value from the loaded file
    const preview = document.createElement('div');
    preview.className = 'data-preview';
    preview.textContent = '';
    preview.id = `preview-${index}`;

    // Remove button
    const removeBtn = document.createElement('button');
    removeBtn.className = 'btn-icon';
    removeBtn.innerHTML = '×';
    removeBtn.title = 'Remove this field';
    removeBtn.onclick = () => { div.remove(); refreshMappingLabels(); };

    div.appendChild(select);
    div.appendChild(label);
    div.appendChild(preview);
    div.appendChild(removeBtn);
    mappingContainer.appendChild(div);
}

/** Re-numbers all mapping row labels after a row is added or removed. */
function refreshMappingLabels() {
    const prefix = currentMode === 'column' ? 'Column' : 'Row';
    document.querySelectorAll('.mapping-row').forEach((row, idx) => {
        row.dataset.index = idx;
        const label = row.querySelector('.row-label');
        if (label) label.textContent = `${prefix} ${idx + 1}`;
    });
}

/**
 * Reads sample values from sheetData and displays them next to each mapping row.
 * Column mode: samples Row 1 (first data row, skipping header).
 * Row mode:    samples Column 1 (first data column, skipping header).
 */
function updatePreviewData() {
    if (!sheetData || sheetData.length === 0) return;

    document.querySelectorAll('.mapping-row').forEach((row, idx) => {
        const previewEl = row.querySelector('.data-preview');
        if (!previewEl) return;

        let sampleVal = '';

        if (currentMode === 'column') {
            const rowToUse = sheetData.length > 1 ? 1 : 0;
            if (sheetData[rowToUse]) sampleVal = sheetData[rowToUse][idx];
        } else {
            if (sheetData[idx] && sheetData[idx].length > 1) sampleVal = sheetData[idx][1];
        }

        if (sampleVal === undefined) sampleVal = '';
        if (String(sampleVal).length > 15) sampleVal = String(sampleVal).substring(0, 15) + '…';
        previewEl.textContent = sampleVal ? `Ex: ${sampleVal}` : '';
    });
}

// ─── VCF Generation ───────────────────────────────────────────────────────────
/**
 * Reads the current mapping configuration, iterates through the dataset,
 * builds vCard 3.0 strings, and triggers a file download.
 */
function generateVCF() {
    if (!sheetData) {
        alert('Please upload a file first.');
        return;
    }

    const mappings = Array.from(
        document.querySelectorAll('.mapping-row .field-select'),
        input => input.value
    );

    if (!mappings.some(m => m !== '')) {
        alert('Please map at least one field (e.g., Name or Phone).');
        return;
    }

    if (!mappings.includes('FN')) {
        if (!confirm("Warning: 'Contact Name' is not mapped. Continue?")) return;
    }
    if (!mappings.some(m => m.startsWith('TEL'))) {
        if (!confirm("Warning: No 'Phone Number' is mapped. Continue?")) return;
    }

    let vcfContent = '';
    let count = 0;

    if (currentMode === 'column') {
        // Column-wise: each row (starting from row 1) is one contact
        for (let r = 1; r < sheetData.length; r++) {
            const rowData = sheetData[r];
            if (!rowData || rowData.length === 0) continue;
            const card = buildVCard(rowData, mappings);
            if (card) { vcfContent += card; count++; }
        }
    } else {
        // Row-wise: each column (starting from col 1) is one contact
        const maxCols = sheetData.reduce((max, row) => Math.max(max, row.length), 0);
        for (let c = 1; c < maxCols; c++) {
            const colData = sheetData.map(row => (row ? row[c] : undefined));
            const card = buildVCard(colData, mappings);
            if (card) { vcfContent += card; count++; }
        }
    }

    if (count === 0) {
        alert('No valid contact data was found with the current mapping.');
        return;
    }

    const stamp = new Date().toISOString().slice(0, 10);
    downloadFile(vcfContent, `contacts_${stamp}.vcf`);
}

/**
 * Constructs a vCard 3.0 string for a single contact.
 * @param {Array}  dataArray - Values for this contact (indexed by position).
 * @param {Array}  mappings  - Field type for each position (e.g., 'FN', 'TEL_CELL').
 * @returns {string|null} vCard string, or null if no data was found.
 */
function buildVCard(dataArray, mappings) {
    let hasData = false;
    let card = 'BEGIN:VCARD\nVERSION:3.0\n';

    mappings.forEach((type, index) => {
        if (!type) return; // Ignore/Skip

        let val = dataArray[index];
        if (val === undefined || val === null || String(val).trim() === '') return;
        val = String(val).trim().replace(/\n/g, '\\n');
        hasData = true;

        switch (type) {
            case 'FN':
                card += `FN:${val}\n`;
                card += `N:;${val};;;\n`;
                break;
            case 'TEL_CELL': card += `TEL;TYPE=CELL:${val}\n`; break;
            case 'TEL_WORK': card += `TEL;TYPE=WORK:${val}\n`; break;
            case 'TEL_HOME': card += `TEL;TYPE=HOME:${val}\n`; break;
            case 'EMAIL': card += `EMAIL:${val}\n`; break;
            case 'ORG': card += `ORG:${val}\n`; break;
            case 'TITLE': card += `TITLE:${val}\n`; break;
            case 'NOTE': card += `NOTE:${val}\n`; break;
            case 'BDAY': card += `BDAY:${val}\n`; break;
            case 'ADR': card += `ADR:;;${val};;;;\n`; break;
            case 'PHOTO':
                card += val.startsWith('http')
                    ? `PHOTO;VALUE=URI:${val}\n`
                    : `PHOTO:${val}\n`;
                break;
        }
    });

    card += 'END:VCARD\n';
    return hasData ? card : null;
}

// ─── File Download ────────────────────────────────────────────────────────────
/**
 * Creates a Blob from the given content and triggers a browser download.
 * @param {string} content  - The text content to save.
 * @param {string} fileName - The suggested filename for the download.
 */
function downloadFile(content, fileName) {
    const blob = new Blob([content], { type: 'text/vcard' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
}

// ─── Bootstrap ────────────────────────────────────────────────────────────────
init();
