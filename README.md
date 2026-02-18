# VCF Wizard Pro

<div align="center">

**A fast, privacy-first, browser-based tool to convert Excel spreadsheets into VCF contact files — in bulk.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![HTML](https://img.shields.io/badge/Built%20With-HTML%2FCSS%2FJS-orange)](https://github.com/KasunHerath-dev)
[![No Server](https://img.shields.io/badge/Backend-None-green)](https://github.com/KasunHerath-dev)
[![Made by](https://img.shields.io/badge/Made%20by-Kasun%20Herath-blueviolet)](https://github.com/KasunHerath-dev)

</div>

---

## Overview

**VCF Wizard Pro** is a zero-dependency, single-page web tool that lets you import an Excel file (`.xlsx` / `.xls`) and export a `.vcf` (vCard) file containing all your contacts — ready to import into any phone, email client, or CRM.

> **100% client-side.** Your data never leaves your browser. No server. No upload. No tracking.

---

## Features

- 📂 **Drag & Drop** Excel file upload
- 🔄 **Column-wise & Row-wise** parsing modes
- 🗂️ **Flexible Field Mapping** — define what each column/row contains
- ➕ **Dynamic Fields** — add as many columns as needed
- 👁️ **Live Data Preview** — see a sample value from your file next to each mapping
- 🔒 **Locked UI** — configuration panel is disabled until a file is loaded
- 📇 **Rich vCard Fields** — Name, Phone (Mobile/Work/Home), Email, Company, Job Title, Address, Birthday, Notes, Profile Picture URL
- ✅ **Validation Warnings** — alerts if mandatory fields (Name, Phone) are not mapped
- 💾 **Instant Download** — generates a timestamped `.vcf` file
- 📱 **Responsive** — works on desktop and mobile browsers

---

## Supported VCF Fields

| Field | VCF Property |
|---|---|
| Contact Name | `FN` / `N` |
| Phone (Mobile) | `TEL;TYPE=CELL` |
| Phone (Work) | `TEL;TYPE=WORK` |
| Phone (Home) | `TEL;TYPE=HOME` |
| Email Address | `EMAIL` |
| Company | `ORG` |
| Job Title | `TITLE` |
| Address | `ADR` |
| Birthday | `BDAY` |
| Notes | `NOTE` |
| Profile Picture (URL) | `PHOTO;VALUE=URI` |

---

## How to Use

### 1. Open the Tool
Open `index.html` directly in any modern browser. No installation or server required.

### 2. Upload Your Excel File
Drag and drop your `.xlsx` or `.xls` file into the upload box, or click to browse.

### 3. Select Parsing Mode

| Mode | When to Use |
|---|---|
| **Column-wise** (default) | Each **row** is a contact. Row 1 is the header. |
| **Row-wise** | Each **column** is a contact. Column A is the header. |

### 4. Map Your Fields
For each column (or row) in your Excel file, select what type of data it contains from the dropdown:

```
Column 1  →  [ Contact Name      ▼ ]   Ex: John Doe
Column 2  →  [ Phone (Mobile)    ▼ ]   Ex: 0771234567
Column 3  →  [ Email Address     ▼ ]   Ex: john@email.com
```

- Use **"-- Ignore/Skip --"** for columns you don't need.
- Click **"+ Add Column"** to map additional columns.

### 5. Download
Click **"Download VCF"** to generate and save your `contacts_YYYY-MM-DD.vcf` file.

### 6. Import to Your Phone
- **Android**: Open the `.vcf` file from your file manager or send it to yourself via email/WhatsApp.
- **iPhone**: Open the `.vcf` file from Files app or email.
- **Google Contacts**: Go to `contacts.google.com` → Import → Select the `.vcf` file.
- **Outlook**: Go to People → Manage → Import contacts.

---

## Project Structure

```
vcf-wizard-pro/
├── index.html      # Application structure & markup
├── style.css       # All styling (dark theme, layout, components)
├── script.js       # All logic (file parsing, mapping UI, VCF generation)
└── README.md       # This file
```

---

## Tech Stack

| Technology | Purpose |
|---|---|
| **HTML5** | Application structure |
| **CSS3** | Styling, layout, animations |
| **Vanilla JavaScript** | All application logic |
| **[SheetJS (xlsx)](https://sheetjs.com/)** | Excel file parsing (loaded via CDN) |
| **[Inter Font](https://fonts.google.com/specimen/Inter)** | Typography (loaded via Google Fonts CDN) |

> No frameworks. No build tools. No `npm install`. Just open and use.

---

## Browser Compatibility

| Browser | Support |
|---|---|
| Chrome / Edge | ✅ Full |
| Firefox | ✅ Full |
| Safari | ✅ Full |
| Opera | ✅ Full |

---

## License

This project is licensed under the **MIT License** — you are free to use, modify, and distribute it.

---

## Author

**Kasun Herath**
- GitHub: [@KasunHerath-dev](https://github.com/KasunHerath-dev)

---

<div align="center">
  <sub>Built with ❤️ — No data leaves your browser.</sub>
</div>
