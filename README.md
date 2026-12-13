<div align="center">

# 🪪 Multi-ID Card A4 Print Studio

**Crop, arrange, and print multiple exact-size CR80 ID cards (`85.6 × 54 mm`) on a single A4 sheet — 100% locally in your browser.**

[![100% Client-Side](https://img.shields.io/badge/Privacy-100%25%20Client--Side-10b981?style=for-the-badge&logo=shield&logoColor=white)](#privacy--security)
[![Card Size CR80](https://img.shields.io/badge/CR80%20Size-85.6%20×%2054%20mm-0f172a?style=for-the-badge)](#print-modes)
[![React](https://img.shields.io/badge/React-18-20232a?style=for-the-badge&logo=react&logoColor=61dafb)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-6-646cff?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06b6d4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

Built for **cyber cafes, CSC centers, and personal document printing** — unlock password-protected PDFs like **e-Aadhaar**, **e-PAN**, and **Voter ID**, crop Front & Back at razor-sharp resolution, and print without wasting paper.

</div>

---

## ✨ How It Works

```mermaid
flowchart LR
    A["1. Upload PDF / Image"] --> B["2. Unlock Locally\n(if encrypted)"]
    B --> C["3. Crop Front & Back\n(CR80 85.6:54 Lock)"]
    C --> D["4. Arrange on A4\n(Reorder, Duplicate, Tune)"]
    D --> E["5. Print or Download PDF\n(Exact mm Scale)"]
```

---

## 🚀 Key Features

| Feature | What It Does |
| :--- | :--- |
| **🔒 Zero-Upload Privacy** | Every PDF unlock, crop, filter, and export runs **100% in your browser RAM**. No server ever sees a file or password. |
| **🔑 Encrypted PDF Support** | Opens password-protected **e-Aadhaar**, **e-PAN**, and other PDFs locally with built-in format hints. |
| **📐 Exact CR80 Dimensions** | Renders cards at real-world **`85.6 × 54 mm`** physical size using CSS `mm` units and high-DPI (`3.0x`) canvas slicing. |
| **📄 Multi-ID Sheet Packing** | Add multiple ID cards onto one **A4 / Letter / Legal / 4×6"** sheet with automatic multi-page overflow. |
| **✂️ Fold & Laminate Mode** | Places Front & Back edge-to-edge (`0 mm` gap) with a center fold mark — fold once, laminate, done. |
| **🔄 Reorder & Duplicate** | Move cards up/down (`↑` / `↓`), duplicate (`×2`, `×3` copies), and tune **Brightness, Contrast & B&W** per card. |
| **🎯 Printer Calibration** | Fine-tune `X / Y` offset in millimeters (`mm`) to compensate for any desktop printer margin shift. |
| **🖨️ Dual Output** | Direct browser print (`@media print` with pre-print checklist) or optimized multi-page **PDF download**. |

---

## 📖 Quick User Guide

### Step 1 — Upload Your ID File
Drag and drop a **PDF** or **JPG/PNG/WebP image** into the left panel.
If your PDF is password-protected, a local unlock modal will appear:

| Document | Usual Password Format | Example |
| :--- | :--- | :--- |
| **e-Aadhaar (UIDAI)** | First 4 letters of name (`CAPS`) + Birth Year | `RAVI1998` |
| **e-PAN (NSDL / UTI)** | Date of Birth (`DDMMYYYY`) | `15081998` |

### Step 2 — Crop Front & Back
1. Keep **`85.6:54`** locked for standard PVC/ID proportions.
2. Drag a box over the **Front Side** and click **Capture Front** (it automatically switches to Back!).
3. Drag a box over the **Back Side** and click **Capture Back**.
4. Use the **Rotate (`90°`)** button if needed, add an optional label (e.g., *Rahul Aadhaar*), and click **Add to A4 Sheet**.

### Step 3 — Arrange & Tune
Repeat for as many IDs as you need on the same sheet:
- Use **↑ / ↓** to choose which card prints 1st, 2nd, 3rd, etc.
- Click the **Copy** icon to print multiple copies of the same card.
- Click the **Sliders** icon to adjust **Brightness**, **Contrast**, or toggle **B&W Copy**.
- Toggle **Cut Lines**, **Card Border**, or **Swap Front/Back**.

### Step 4 — Print at Exact 100% Scale
Click **Print Sheet** (or **Download PDF**). In your browser's print dialog, use these settings so cards stay exactly `85.6 × 54 mm`:

> [!IMPORTANT]
> - **Paper Size:** Match your selected sheet (default `A4`)
> - **Scale:** `100%` / **Actual Size** *(disable "Fit to page")*
> - **Margins:** `None`
> - **Headers & Footers:** `Off / Unchecked`

---

## 🖨️ Print Modes

| Mode | Best For | Layout |
| :--- | :--- | :--- |
| **Side-by-Side** | Standard A4 sheets & paper cutouts | Front on left, Back on right with adjustable gap |
| **Fold & Laminate** | Fast lamination pouches | `0 mm` gap with subtle center fold guide line |
| **Duplex** | Double-sided cardstock | Page 1 = all Fronts · Page 2 = all Backs |

---

## ⌨️ Keyboard Shortcuts

| Key | Action |
| :---: | :--- |
| `1` | Switch crop tool to **Front Side** |
| `2` | Switch crop tool to **Back Side** |
| `Enter` | **Capture** current crop box |
| `Ctrl + P` | Open **Print Checklist** & print sheet |

---

## 🛡️ Privacy & Security

- **Zero backend, zero tracking, zero cloud storage.**
- Customer ID images and PDF passwords live **only in browser memory** and are wiped instantly when you click **Clear & Wipe** or close the tab.
- Only non-sensitive layout defaults (paper size, gaps, cut line toggles, printer `X/Y` offset) are saved in `localStorage`.

---

## 💻 Run Locally

```bash
# 1. Clone the repository
git clone https://github.com/Gouravkar007/id-card-print-studio.git
cd id-card-print-studio

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

To create a production build:

```bash
npm run build
npm run preview
```

---

## 📁 Project Structure

```text
src/
├── components/
│   ├── layout/      # Header bar & top actions
│   ├── common/      # Privacy badge & Print Checklist modal
│   ├── viewer/      # Dropzone, toolbar, high-DPI crop canvas, password modal, staging bar
│   └── sheet/       # A4 preview, card slot, reorder queue, layout controls
├── constants/       # CR80 & paper sizes (mm), starter ID preset definitions
├── hooks/           # PDF state, card queue, persisted sheet settings, shortcuts
├── types/           # TypeScript interfaces for cards, sheets, and PDFs
└── utils/           # PDF.js loader, canvas cropper, filters, layout engine, jsPDF exporter
```

---

## 🗺️ Roadmap

See [next_level_vision.md](./next_level_vision.md) for the full brainstorm and upcoming milestones:
- **Phase 2:** One-click auto-crop presets (e-Aadhaar, e-PAN, e-EPIC), 4-point perspective deskew for crooked phone photos, shadow removal / ink-saving cleanup, and one-click Aadhaar masking.
- **Phase 3:** Offline-first PWA install, PVC card tray templates, mixed ID + passport photo sheets, and multi-language UI (English / Hindi / regional).

---

<div align="center">

Made by **Gourav Goel** · See [LICENSE](./LICENSE) for details.

</div>
