# Phase 5 – Customers, quotations and PDF

Status: built and unit-tested (432 Jest + 28 database tests, TypeScript and ESLint clean). The app builds and
starts on an Android phone. The flows below have **not** yet been walked through on a device, and the
`save_quotation` migration has **not** been applied to the hosted project at the time of writing.

## Flow

```
Home / Quotations tab -> "New quotation" -> Categories -> Designs -> Measurements -> Summary
Summary -> "Create quotation" -> Quotation review (customer, items, notes, terms, PDF language)
          -> Save draft  |  Complete quotation (confirmation, then frozen)
Quotation detail -> View PDF (preview, share, download) | Edit (drafts) | Duplicate | Delete
Customers tab -> list (search, paging) -> detail (their quotations, "New quotation") -> add / edit / delete
Settings -> Business & quotation settings (name, address, phone, e-mail, number prefix, default terms)
```

## How a quotation is stored
`public.save_quotation(jsonb)` (migration `20261218140000_save_quotation.sql`) saves the header, one group per
category and the items **in one transaction**. It runs as the signed-in user, so row level security applies.
- A repeated `client_request_id` returns the quotation already saved (double tap / retry safe).
- Only drafts can be changed. A completed quotation is frozen; duplicate it to change it.
- Amounts, rates and every calculated cell are stored exactly as sent. The amount columns are plain `numeric`
  (no 4-decimal rounding), so a regenerated PDF shows the original amounts.
- Customer and business details are copied into the quotation (snapshots).
- PDFs are never stored anywhere on a server.

## PDF
`src/core/pdf`: `quotationHtml.ts` builds the document as a pure function of the saved quotation (same data, same
document), `windowSvg.ts` draws each design from the shared geometry, `pdfService.ts` turns the HTML into a PDF on
the phone (`react-native-html-to-pdf`), previews it (`react-native-pdf`), shares it (`react-native-share`) and
downloads it (Android Downloads folder; iOS "Save to Files"). Fonts (Montserrat and Noto Sans Gujarati) are
embedded as base64 so Gujarati shapes correctly. The temporary file is deleted when the preview closes.
The PDF shows the category total and rate, each item's drawing, size and quantity, never a price per item
(approved option C), and never internal costs or profit.

## Decisions I made (please confirm)
1. **Completed quotations are read-only.** "Edit" is for drafts; completed ones are duplicated.
2. **Duplicate = new draft recalculated with today's rates.** The original stays untouched.
3. **Draft amounts use current rates** each time a draft is reopened; they freeze on completion.
4. **A customer is required to complete** a quotation (not to save a draft).
5. Business details live in the user's profile (Settings) and are copied into each quotation.
6. New libraries: `react-native-html-to-pdf`, `react-native-pdf`, `react-native-blob-util`, `react-native-share`.

## Known limits
- Gujarati rendering in the PDF is untested on a device until you open one.
- iOS has no shared Downloads folder, so "Download" opens the share sheet (Save to Files).
- The category total and the grand total are plain sums of the sheet's amounts. Each is shown to 2 decimals, so
  the printed lines can differ by 1 paisa from the printed total when amounts end at a rounding edge.
- `npm audit` reports 28 moderate advisories in the dependency tree (not triaged yet).
