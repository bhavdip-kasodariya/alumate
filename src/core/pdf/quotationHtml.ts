import type { PdfLanguage, Quotation, QuotationGroup } from '@/core/quotation';
import {
  formatCurrency,
  formatDate,
  formatInches,
  formatSqFt,
} from '@/utils/format';
import { escapeHtml, multiline } from './html';
import { windowSvgMarkup } from './windowSvg';

export type PdfLabelKey =
  | 'quotation'
  | 'number'
  | 'date'
  | 'billedTo'
  | 'item'
  | 'drawing'
  | 'design'
  | 'size'
  | 'qty'
  | 'area'
  | 'ratePerSqft'
  | 'amount'
  | 'total'
  | 'notes'
  | 'terms'
  | 'preparedWith'
  | 'draftNotice';

/** Translates a PDF label into the PDF's language (not the app's current language). */
export type PdfTranslate = (key: PdfLabelKey) => string;

export interface PdfFonts {
  /** CSS @font-face rules; empty when the fonts could not be loaded (the system fonts are used). */
  css: string;
}

const pick = (lang: PdfLanguage, en: string, gu: string | null) =>
  lang === 'gu' && gu ? gu : en;

/** Same rule the app and the database use: only a small PNG/JPEG data URI is ever put in the page. */
const LOGO_FORMAT = /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/;
const logoHtml = (logo: string) =>
  LOGO_FORMAT.test(logo) ? `<img class="logo" src="${logo}" alt=""/>` : '';

const sizeText = (length: number, height: number) =>
  `${formatInches(length)} × ${formatInches(height)}`;

function groupHtml(
  group: QuotationGroup,
  lang: PdfLanguage,
  t: PdfTranslate,
): string {
  const rows = group.items
    .map(
      (item, index) => `
      <tr>
        <td class="c">${index + 1}</td>
        <td class="c draw">${windowSvgMarkup(item.illustration, 64)}</td>
        <td>${escapeHtml(pick(lang, item.designName, item.designNameGu))}</td>
        <td class="n">${escapeHtml(sizeText(item.length, item.height))}</td>
        <td class="n">${item.qty}</td>
      </tr>`,
    )
    .join('');
  // Option C (approved): the category total and rate only, never a price per item.
  return `
    <section class="group">
      <h2>${escapeHtml(
        pick(lang, group.categoryName, group.categoryNameGu),
      )}</h2>
      <table>
        <thead><tr>
          <th class="c">${escapeHtml(t('item'))}</th>
          <th class="c">${escapeHtml(t('drawing'))}</th>
          <th>${escapeHtml(t('design'))}</th>
          <th class="n">${escapeHtml(t('size'))}</th>
          <th class="n">${escapeHtml(t('qty'))}</th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <table class="sum">
        <tr><td>${escapeHtml(t('area'))}</td><td class="n">${formatSqFt(
    group.billingSqft,
  )}</td></tr>
        <tr><td>${escapeHtml(t('ratePerSqft'))}</td><td class="n">${
    group.rate === null ? '—' : formatCurrency(group.rate)
  }</td></tr>
        <tr class="strong"><td>${escapeHtml(
          t('amount'),
        )}</td><td class="n">${formatCurrency(group.amount)}</td></tr>
      </table>
    </section>`;
}

/**
 * Builds the quotation PDF as HTML. A pure function of the saved quotation: the same data always
 * gives the same document, so a regenerated PDF shows the original amounts. It never reads current
 * rates or rules, and never prints internal costs or profit.
 */
export function buildQuotationHtml(
  q: Quotation,
  lang: PdfLanguage,
  t: PdfTranslate,
  fonts: PdfFonts,
  logo = '',
): string {
  const business = q.business.name.trim() || 'AluMate';
  const contact = [q.business.phone, q.business.email]
    .filter(s => s.trim())
    .map(escapeHtml)
    .join(' · ');
  const customerLines = [q.customer.phone, q.customer.email]
    .filter(s => s.trim())
    .map(escapeHtml)
    .join(' · ');
  const date = formatDate(q.completedAt ?? q.createdAt ?? new Date());
  const family =
    lang === 'gu' ? "'AluGujarati','AluLatin'" : "'AluLatin','AluGujarati'";

  return `<!DOCTYPE html>
<html lang="${lang}"><head><meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<style>
${fonts.css}
@page { margin: 0; }
* { box-sizing: border-box; }
body { margin: 0; padding: 28px 30px; font-family: ${family}, sans-serif; font-size: 11px;
  color: #1E293B; line-height: 1.45; }
header { display: flex; justify-content: space-between; align-items: flex-start;
  border-bottom: 3px solid #12304A; padding-bottom: 10px; margin-bottom: 14px; }
.brand { display: flex; align-items: center; gap: 12px; }
.logo { max-height: 56px; max-width: 120px; object-fit: contain; }
.biz h1 { font-size: 18px; color: #12304A; margin: 0 0 3px; }
.biz p, .meta p { margin: 0; color: #475569; }
.meta { text-align: right; }
.meta h2 { font-size: 15px; color: #0D9488; margin: 0 0 3px; letter-spacing: .5px; }
.cust { margin-bottom: 14px; }
.label { color: #64748B; font-size: 9.5px; text-transform: uppercase; letter-spacing: .6px; }
.cust .name { font-weight: 700; font-size: 12.5px; }
.group { margin-bottom: 14px; page-break-inside: avoid; }
.group h2 { font-size: 13px; color: #12304A; margin: 0 0 5px; page-break-after: avoid; }
table { width: 100%; border-collapse: collapse; }
th { background: #12304A; color: #fff; font-weight: 600; text-align: left; padding: 5px 6px; font-size: 10px; }
td { padding: 4px 6px; border-bottom: 1px solid #E2E8F0; vertical-align: middle; }
tr { page-break-inside: avoid; }
.c { text-align: center; width: 9%; } .draw { width: 16%; } .n { text-align: right; white-space: nowrap; }
.sum { width: 58%; margin-left: auto; margin-top: 6px; }
.sum td { border-bottom: 1px solid #E2E8F0; }
.sum .strong td { font-weight: 700; color: #12304A; border-bottom: 2px solid #12304A; }
.total { margin: 16px 0; padding: 10px 12px; background: #12304A; color: #fff; display: flex;
  justify-content: space-between; font-size: 15px; font-weight: 700; page-break-inside: avoid; }
.block { margin-top: 10px; page-break-inside: avoid; }
.block p { margin: 3px 0 0; color: #334155; }
footer { margin-top: 18px; text-align: center; color: #94A3B8; font-size: 9px; }
.draft { background: #FEF3C7; color: #92400E; padding: 4px 8px; border-radius: 4px; display: inline-block; margin-bottom: 8px; }
</style></head>
<body>
<header>
  <div class="brand">
  ${logoHtml(logo)}
  <div class="biz">
    <h1>${escapeHtml(business)}</h1>
    ${
      q.business.address.trim() ? `<p>${multiline(q.business.address)}</p>` : ''
    }
    ${contact ? `<p>${contact}</p>` : ''}
  </div>
  </div>
  <div class="meta">
    <h2>${escapeHtml(t('quotation'))}</h2>
    <p>${escapeHtml(t('number'))}: <strong>${escapeHtml(
    q.number ?? '—',
  )}</strong></p>
    <p>${escapeHtml(t('date'))}: ${escapeHtml(date)}</p>
  </div>
</header>
${
  q.status === 'draft'
    ? `<div class="draft">${escapeHtml(t('draftNotice'))}</div>`
    : ''
}
<div class="cust">
  <div class="label">${escapeHtml(t('billedTo'))}</div>
  <div class="name">${escapeHtml(q.customer.name || '—')}</div>
  ${
    q.customer.address.trim()
      ? `<div>${multiline(q.customer.address)}</div>`
      : ''
  }
  ${customerLines ? `<div>${customerLines}</div>` : ''}
</div>
${q.groups.map(g => groupHtml(g, lang, t)).join('')}
<div class="total"><span>${escapeHtml(t('total'))}</span><span>${formatCurrency(
    q.total,
  )}</span></div>
${
  q.notes.trim()
    ? `<div class="block"><div class="label">${escapeHtml(
        t('notes'),
      )}</div><p>${multiline(q.notes)}</p></div>`
    : ''
}
${
  q.terms.trim()
    ? `<div class="block"><div class="label">${escapeHtml(
        t('terms'),
      )}</div><p>${multiline(q.terms)}</p></div>`
    : ''
}
<footer>${escapeHtml(t('preparedWith'))}</footer>
</body></html>`;
}
