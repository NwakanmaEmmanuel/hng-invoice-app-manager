# Invoice App

A full-featured invoice management application built with React, Tailwind CSS, and Context API. Users can create, edit, filter, and manage invoices with draft and pending statuses — with full dark mode support and a responsive mobile-first layout.

---

## Table of Contents

- [Setup Instructions](#setup-instructions)
- [Architecture](#architecture)
- [Trade-offs](#trade-offs)
- [Accessibility Notes](#accessibility-notes)
- [Improvements Beyond Requirements](#improvements-beyond-requirements)

---

## Setup Instructions

### Prerequisites

- Node.js v18 or higher
- npm v9 or higher

### Installation

```bash
# Clone the repository
git clone https://github.com/NwakanmaEmmanuel/hng-invoice-app-manager.git
cd invoice-app

# Install dependencies
npm install

# Start the development server
npm run dev
```

The app will be available at `http://localhost:5173` (Vite default).

### Build for Production

```bash
npm run build
npm run preview   # preview the production build locally
```

### Environment

No environment variables are required. All data is persisted in `localStorage` under the key `invoice-app-invoices`.

### Tech Stack

| Tool | Version | Purpose |
|------|---------|---------|
| React | 18 | UI framework |
| Vite | 5 | Build tool & dev server |
| Tailwind CSS | 3 | Utility-first styling |
| Context API | built-in | Global state management |

---

## Architecture

```
src/
├── context/
│   └── AppContext.jsx       # Global state, actions, localStorage sync
├── components/
│   ├── InvoiceForm.jsx      # Slide-in drawer form (create & edit)
│   ├── InvoiceList.jsx      # Home screen list with filter
│   ├── InvoiceDetail.jsx    # Single invoice view
│   ├── InvoiceCard.jsx      # List item component
│   └── StatusBadge.jsx      # Coloured status pill
├── utils/
│   ├── helpers.js           # generateId, calcPaymentDue, today
│   └── data.js              # Seed/initial invoice data
└── main.jsx                 # Entry point, AppProvider wraps app
```

### State Management — `AppContext`

All application state lives in a single React context:

```
invoices[]        — source of truth for all invoice records
selectedInvoice   — currently viewed/edited invoice (by reference)
formMode          — null | 'create' | 'edit' — controls drawer visibility
filterStatus      — null | 'draft' | 'pending' | 'paid' — list filter
```

Actions exposed from context: `addInvoice`, `updateInvoice`, `deleteInvoice`, `markAsPaid`, `setFormMode`, `setSelectedInvoice`, `goBack`, `setFilterStatus`.

`useEffect` syncs `invoices` to `localStorage` on every change so state survives page refreshes.

### Data Flow

```
User interaction
      │
      ▼
Component calls context action (e.g. addInvoice)
      │
      ▼
AppContext updates invoices[] via useState
      │
      ├──► localStorage.setItem (persistence)
      │
      └──► React re-render propagates to all consumers
```

### Form Architecture (`InvoiceForm.jsx`)

The form manages its own local state (`form`, `errors`) derived from `selectedInvoice` via `buildForm()`. On save, `buildInvoice()` reconstructs a clean invoice object from form state before handing it to the context action. This keeps the form isolated — it never mutates global state directly.

Key helpers:

- `buildForm(inv)` — maps an invoice into flat form fields for controlled inputs
- `buildInvoice(form, id, status)` — maps form fields back into the invoice shape, computing item totals and the overall total
- `validate(form)` — returns an `errors` object; non-empty errors block save and surface inline messages

### Routing

The app uses a lightweight internal navigation model (no React Router) controlled by `formMode` and `selectedInvoice` in context. Three views exist:

- **List view** — `selectedInvoice === null`
- **Detail view** — `selectedInvoice !== null`, `formMode === null`
- **Form drawer** — `formMode === 'create' | 'edit'` (overlays current view)

---

## Trade-offs

### No React Router
Using context-driven view switching rather than React Router keeps the bundle smaller and avoids URL-based navigation (appropriate for a single-page tool). The trade-off is that deep linking and browser back/forward navigation are not natively supported.

### localStorage over a Backend
All data persists in `localStorage`, which means data is local to one browser and one device, with a ~5 MB limit. For a real product you'd want a database-backed API. The advantage is zero infrastructure and instant setup.

### Flat Form State
The form uses a single flat state object (`form`) rather than splitting `senderAddress`, `clientAddress`, and `items` into nested sub-states. This simplifies change handlers (`set(key, val)`) but means field names are coupled to the flat mapping in `buildForm` / `buildInvoice`. Any schema change requires updating both ends.

### No Optimistic Updates
Context actions update state synchronously; there's no async layer. This is fine for localStorage but would require rework if migrated to an API (you'd want optimistic updates + error rollback).

### Tailwind JIT vs Component Library
Tailwind utility classes are used directly rather than a component library like shadcn/ui or Radix. This gives complete design control matching the Figma spec, at the cost of more verbose JSX and no built-in accessible primitives (which had to be handled manually — see Accessibility Notes).

### Items Error — Two Separate Keys
The validation splits form-level errors (`errors.fields`) from item-list errors (`errors.items`) so both can be shown independently. An alternative would be a single `formErrors` array, but two keys is simpler to conditionally render and target in tests.

---

## Accessibility Notes

### Keyboard Navigation
- The form drawer traps focus on open; the first input receives focus automatically via `firstRef` after a short delay to allow CSS transitions to complete.
- Pressing `Escape` discards the form and closes the drawer.
- All interactive elements (buttons, inputs, selects) are native HTML elements and are natively keyboard-focusable.

### ARIA
- The drawer uses `role="dialog"` and `aria-modal="true"` to signal to screen readers that it is a modal layer.
- `aria-label` on the dialog is dynamic: `"Edit invoice #XY4321"` in edit mode, `"New invoice"` in create mode.
- Delete/remove icon buttons use `aria-label="Remove item"` since the button contains only an SVG with no visible text.

### Semantic HTML
- Form sections use `<fieldset>` and `<legend>` for "Bill From" / "Bill To" groups, giving screen readers meaningful grouping context.
- `<label>` elements are associated with every input either via wrapping or `htmlFor`.

### Error Messaging
- Field errors appear inline adjacent to their label (e.g. `Street Address — Required`) rather than in a remote error summary, so users relying on assistive technology encounter the error at the point of input.
- Error text on labels uses a distinct colour (`#EC5757`) and the input border also changes colour — colour alone is never the only indicator; the text message always accompanies it.

### Colour Contrast
- All foreground text on the purple (`#7C5DFA`) action buttons uses white, meeting WCAG AA for normal text.
- Dark mode surface colours (`#141625`, `#1E2139`) are paired with white or near-white text to maintain contrast ratios above 4.5:1.

### Reduced Motion
The slide-in animation on the drawer does not currently respect `prefers-reduced-motion`. This is a known gap (see Improvements below).

---

## Improvements Beyond Requirements

### Implemented

- **Dark / Light mode toggle** — persisted to `localStorage` alongside invoice data; defaults to the OS preference via `prefers-color-scheme`.
- **Responsive layout** — three distinct breakpoints (mobile `<768px`, tablet `768–1023px`, desktop `≥1024px`). The sidebar nav collapses to a bottom bar on mobile. The invoice form grid adapts from single-column to multi-column at the `md` breakpoint.
- **Dual error display** — validation shows both "All fields must be added" and "An item must be added" as separate messages when both conditions fail, matching the design spec precisely.
- **Payment due calculation** — `calcPaymentDue` adds payment terms (1 / 7 / 14 / 30 days) to the invoice date and surfaces a formatted due date, not just the raw offset.
- **Auto-computed item totals** — each line item's `total` field recalculates on every quantity or price keystroke; the invoice grand total is derived from the sum of all item totals.
- **Draft vs Pending** — new invoices can be saved as draft (skips strict validation) or sent directly (full validation enforced). Existing invoices retain their status on edit and can be promoted to `paid` from the detail view.
- **Scrollbar hiding on drawer** — `scrollbar-hide` utility prevents the inner scroll container from showing a native scrollbar, maintaining the clean design on all platforms.

### Potential Future Improvements

- **`prefers-reduced-motion` support** — wrap the drawer slide-in transition in a `@media (prefers-reduced-motion: reduce)` rule to disable animation for users who need it.
- **Focus trap in modal** — implement a proper focus trap (Tab / Shift+Tab cycles only within the drawer while it is open) using a library like `focus-trap-react` or a custom hook.
- **Invoice PDF export** — add a "Download PDF" button on the detail view using `@react-pdf/renderer` to generate a print-ready invoice.
- **Search** — a text input on the list view to filter invoices by client name or invoice ID, complementing the existing status filter.
- **Pagination / virtualisation** — for large datasets, replace the flat mapped list with a windowed list (`react-virtual`) to keep rendering performant.
- **Unit & integration tests** — `validate()`, `buildForm()`, and `buildInvoice()` are pure functions ideal for unit tests with Vitest. `InvoiceForm` interactions (add item, submit with errors) suit React Testing Library integration tests.
- **Sync to a backend** — replace the localStorage adapter with a thin API client (e.g. `fetch` against a REST endpoint or a Supabase client) while keeping the same context interface, so components need no changes.
- **Undo delete** — surface a toast notification with an "Undo" action after deleting an invoice, using a short timeout before the record is actually removed from state.
