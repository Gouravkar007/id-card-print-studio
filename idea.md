# Project Specification: Multi-ID Card A4 Print & Layout Studio

## 1. Project Overview & Goal
Build a fast, 100% client-side web application designed for cyber cafes, CSC centers, and personal document printing. The app allows users to upload ID card PDFs (including password-protected Indian IDs like e-Aadhaar, e-PAN, and Voter ID) or images, interactively crop the **Front** and **Back** sides, and arrange multiple ID cards onto a single **A4-sized sheet (`210mm × 297mm`)** in a customizable order (1st, 2nd, 3rd, 4th, etc.) to save paper and print at exact physical ID dimensions (`85.6mm × 54mm`).

### Core Principles
- **100% Client-Side & Private:** All PDF rendering, password unlocking, cropping, and A4 composition happen locally in the browser. Zero files are uploaded to any backend server.
- **Zero-Cost Hosting:** Designed as a static Single-Page Application (SPA) ready for free deployment on **Vercel** or **GitHub Pages**.
- **Print-Accurate Dimensions:** Uses exact millimeter (`mm`) CSS sizing and high-DPI canvas rendering (`300 DPI` equivalent) so text, QR codes, and photos remain crisp when printed.

---

## 2. Recommended Tech Stack & Tools

| Category | Recommended Tool / Library | Purpose |
| :--- | :--- | :--- |
| **Framework** | **React 18+ with Vite** (or **Next.js App Router**) | Fast component architecture and seamless Vercel deployment |
| **Styling** | **Tailwind CSS** + **Lucide React** (icons) | Clean, responsive split-screen workspace UI |
| **PDF Rendering** | **`pdfjs-dist` (Mozilla PDF.js)** | Renders PDF pages onto an HTML5 `<canvas>` at high scale (`2.5x–3x`) and handles password-protected PDFs |
| **Cropping** | **Custom HTML5 Canvas / `react-image-crop`** | Lets users draw, move, and resize crop boxes for Front and Back sides |
| **PDF Export** | **`jspdf`** | Generates a downloadable, print-ready A4 PDF file directly in the browser |
| **Direct Printing** | **Native CSS `@media print`** | Formats the A4 sheet cleanly for `Ctrl + P` printing without UI clutter |
| **Hosting** | **GitHub + Vercel (Free Hobby Tier)** | Automatic CI/CD deployment on `git push` |

---

## 3. End-to-End User Workflow

### Step 1: Upload PDF or Image
1. User drags and drops or selects a **PDF file** (or JPG/PNG image) from their computer.
2. **Password Handling:** If the PDF is encrypted (e.g., an e-Aadhaar PDF), a modal prompts the user for the password and unlocks it locally via `pdfjs-dist`.
3. **Page Selection:** If the PDF has multiple pages, the user can switch between pages (`Page 1`, `Page 2`, etc.) and adjust zoom/brightness/contrast if the scan is dark.

### Step 2: Crop Front Side & Back Side
1. The selected PDF page renders onto an interactive **Source Canvas**.
2. User toggles **"Select Front Side"**, drags a crop rectangle over the front of the ID card, and clicks **"Capture Front"**.
   - *Optional Helper:* A **"Lock ID Aspect Ratio (`85.6 : 54`)"** toggle keeps the crop box proportional to a standard CR80 PVC card.
3. User toggles **"Select Back Side"**, drags a second crop rectangle over the back of the ID card, and clicks **"Capture Back"**.
4. Both cropped previews appear side-by-side in a staging bar so the user can verify clarity, rotate (`90°`), or re-crop before adding to the sheet.

### Step 3: Add to A4 Sheet & Repeat for Multiple IDs
1. User clicks **"Add ID Pair to A4 Page"**.
2. The Front + Back pair is added as **Card #1** on the live **A4 Page Preview (`210mm × 297mm`)**.
3. User clicks **"Upload Another PDF"** (or selects another area on the current PDF) to crop **Card #2**, **Card #3**, **Card #4**, and **Card #5**, adding them all onto the same A4 page to avoid wasting paper.
4. If the user adds more cards than fit on a single A4 page, the app automatically creates **Page 2**, **Page 3**, etc.

### Step 4: Custom Ordering & A4 Sheet Arrangement
Users have full control over how cards are ordered and styled on the A4 canvas:
- **Custom Slot Ordering:** Reorder cards (`1st`, `2nd`, `3rd`, `4th`, `5th`) using **Move Up / Move Down** buttons or drag-and-drop so any customer's ID can be placed first, second, third, or fourth.
- **Layout Modes:**
  - *Standard Side-by-Side (Default):* Front card on the left, Back card on the right (fits up to 4–5 ID pairs vertically on one portrait A4 sheet).
  - *Custom Grid / Free Placement:* Option to adjust horizontal gap, vertical gap, and page margins (`mm`).
- **Print Helpers:**
  - Toggle **Dashed Cut Lines / Scissor Guides** around each card for easy trimming.
  - Toggle **Thin Card Border (`1px solid`)** for white-background IDs like Aadhaar.
  - Quick **Brightness / Contrast** sliders per card to make dull scans print clearly.

### Step 5: Print or Download A4 PDF
- **Direct Print (`Print A4 Sheet`):** Triggers `window.print()` using strict `@media print` rules (`@page { size: A4 portrait; margin: 0; }`) that hide all sidebars and toolbars, printing only the A4 sheet at `100%` actual scale.
- **Save as PDF (`Download A4 PDF`):** Uses `jspdf` to export a high-resolution `A4` PDF file so the user can save it or print it later.

---

## 4. Application UI Architecture

```text
+-----------------------------------------------------------------------------------+
| HEADER: App Title | [+ Upload PDF/Image] | [Clear Sheet] | [Download PDF] [Print] |
+-----------------------------------------+-----------------------------------------+
| LEFT PANEL: PDF VIEWER & CROP STUDIO    | RIGHT PANEL: LIVE A4 PAGE PREVIEW       |
|                                         |                                         |
| [Page < 1/1 >] [Zoom] [Lock 85.6x54]    |  +-----------------------------------+  |
| +-------------------------------------+ |  |         A4 SHEET (210x297mm)      |  |
| |                                     | |  |  +-------------+ +-------------+  |  |
| |     Rendered High-DPI PDF Canvas    | |  |  | 1. Front    | | 1. Back     |  |  |
| |     with Draggable Crop Box         | |  |  +-------------+ +-------------+  |  |
| |                                     | |  |  - - - - - - - - - - - - - - - -  |  |
| +-------------------------------------+ |  |  +-------------+ +-------------+  |  |
|                                         |  |  | 2. Front    | | 2. Back     |  |  |
| STAGING PREVIEW:                        |  |  +-------------+ +-------------+  |  |
| [Front Preview]   [Back Preview]        |  |  - - - - - - - - - - - - - - - -  |  |
| [Capture Front]   [Capture Back]        |  |  +-------------+ +-------------+  |  |
|                                         |  |  | 3. Front    | | 3. Back     |  |  |
| [ + Add Pair to A4 Sheet ]              |  |  +-------------+ +-------------+  |  |
|                                         |  +-----------------------------------+  |
|                                         |                                         |
|                                         | CARD QUEUE & CONTROLS:                  |
|                                         | 1. Card #1 [↑] [↓] [Delete]           |
|                                         | 2. Card #2 [↑] [↓] [Delete]           |
|                                         | [x] Show Cut Lines  [x] Card Border   |
+-----------------------------------------+-----------------------------------------+
```

---

## 5. Data Structure (State Design)

```typescript
interface CroppedIDPair {
  id: string;
  label: string;          // e.g., "ID Card #1"
  frontDataUrl: string;   // High-DPI cropped PNG data URL
  backDataUrl: string;    // High-DPI cropped PNG data URL
  brightness: number;     // Default: 100 (%)
  contrast: number;       // Default: 100 (%)
  rotation: number;       // 0, 90, 180, 270
}

interface SheetSettings {
  cardWidthMm: number;    // Default: 85.6
  cardHeightMm: number;   // Default: 54.0
  gapXMm: number;         // Horizontal gap between Front and Back (e.g., 8mm)
  gapYMm: number;         // Vertical gap between rows (e.g., 6mm)
  marginTopMm: number;    // Default: 10mm
  showCutLines: boolean;  // Dashed cutting guides
  showBorder: boolean;    // Thin solid border around each card
}
```

---

## 6. Key Technical Requirements for the AI Developer
1. **High-DPI Canvas Extraction:** When rendering the PDF page with `pdfjs-dist`, render at `scale = 3.0` internally even if scaled down visually via CSS on screen. When cropping, slice pixels from the full-resolution canvas so printed text and barcodes are razor-sharp.
2. **Exact Print Scaling:** Use real-world millimeter units (`width: 210mm; height: 297mm` for the A4 sheet and `width: 85.6mm; height: 54mm` for each card) inside the print container, and include `@media print` rules that strip margins and box shadows so browsers do not shrink the page onto a second sheet.
3. **Worker Configuration for Vite/Next.js:** Configure `pdfjs-dist` worker cleanly (e.g., using `new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url)` in Vite) so there are no bundler or CORS worker errors when deployed to Vercel.
4. **Build Milestones:**
   - **Phase 1:** Project setup (React + Vite + Tailwind + `pdfjs-dist`), PDF upload, password modal, and canvas rendering.
   - **Phase 2:** Interactive Front/Back crop box selection and staging preview.
   - **Phase 3:** A4 sheet layout engine with custom ordering (`1st, 2nd, 3rd, 4th...`), multi-page overflow handling, cut lines, and border toggles.
   - **Phase 4:** Print stylesheet (`@media print`), `jspdf` export, and Vercel deployment configuration.