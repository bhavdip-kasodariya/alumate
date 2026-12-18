import { buildQuotationHtml, type PdfLabelKey } from '@/core/pdf/quotationHtml';
import { escapeHtml, multiline } from '@/core/pdf/html';
import { windowSvgMarkup } from '@/core/pdf/windowSvg';
import { initI18n } from '@/i18n';
import i18n from 'i18next';
import { searchPattern } from '@/services/supabase/search';
import { formatCurrency } from '@/utils/format';
import { categories, sampleQuotation } from '../../support/quotations';

beforeAll(() => initI18n('en'));
const tr = (lang: 'en' | 'gu') => {
  const t = i18n.getFixedT(lang);
  return (k: PdfLabelKey) => t(`pdf.${k}`);
};
const fonts = { css: '/*fonts*/' };

describe('quotation PDF html', () => {
  it('shows the original total and category amounts, in English', () => {
    const q = sampleQuotation();
    const html = buildQuotationHtml(q, 'en', tr('en'), fonts);
    expect(html).toContain('QUOTATION');
    expect(html).toContain('QT-0001');
    expect(html).toContain(formatCurrency(q.total));
    for (const g of q.groups) {
      expect(html).toContain(formatCurrency(g.amount));
      expect(html).toContain(g.categoryName);
    }
    expect(html).toContain('Shree Aluminium');
    expect(html).toContain('Ramesh Patel');
    expect(html).toContain('/*fonts*/');
  });

  it('renders in Gujarati with Gujarati labels and Latin digits', () => {
    const q = sampleQuotation({ pdfLanguage: 'gu' });
    q.groups[0].categoryNameGu = 'ડોમલ';
    const html = buildQuotationHtml(q, 'gu', tr('gu'), fonts);
    expect(html).toContain('lang="gu"');
    expect(html).toContain(i18n.t('pdf.quotation', { lng: 'gu' }));
    expect(html).toContain('ડોમલ'); // Gujarati category name
    expect(html).toContain(formatCurrency(q.total)); // numbers unchanged by language
    expect(html).not.toMatch(/[૦-૯]/); // no Gujarati digits
  });

  it('is deterministic: regenerating from the same saved data gives the same document', () => {
    const q = sampleQuotation();
    expect(buildQuotationHtml(q, 'en', tr('en'), fonts)).toBe(
      buildQuotationHtml(structuredClone(q), 'en', tr('en'), fonts),
    );
  });

  it('never prints a price per item (approved option C) and never costs or profit', () => {
    const q = sampleQuotation();
    const html = buildQuotationHtml(q, 'en', tr('en'), fonts);
    const body = html.slice(html.indexOf('<tbody>'), html.indexOf('</tbody>'));
    expect(body).not.toContain('₹');
    const visible = html.slice(html.indexOf('<body>')).toLowerCase(); // not the page CSS
    expect(visible).not.toContain('profit');
    expect(visible).not.toContain('margin');
    expect(visible).not.toContain('hiren');
    // Internal cost lines of the sheet are not in the document.
    const costCells = categories[0].rule.summary?.costLines ?? [];
    for (const line of costCells) {
      const v = q.groups[0].results[line.cell];
      if (
        typeof v === 'number' &&
        Math.abs(v) > 1000 &&
        v !== q.groups[0].amount
      ) {
        expect(html).not.toContain(formatCurrency(v));
      }
    }
  });

  it('escapes user text so a name cannot inject markup', () => {
    const q = sampleQuotation();
    q.customer.name = '<script>alert(1)</script> & "Co"';
    q.notes = '<img src=x onerror=alert(1)>';
    const html = buildQuotationHtml(q, 'en', tr('en'), fonts);
    expect(html).not.toContain('<script>alert');
    expect(html).not.toContain('<img src=x');
    expect(html).toContain('&lt;script&gt;');
    expect(html).toContain('&amp;');
  });

  it('marks drafts and falls back to AluMate when no business name is set', () => {
    const q = sampleQuotation({ status: 'draft', number: null });
    q.business.name = '';
    const html = buildQuotationHtml(q, 'en', tr('en'), fonts);
    expect(html).toContain('DRAFT');
    expect(html).toContain('<h1>AluMate</h1>');
  });

  it('shows a dash instead of a rate when the sheet had none', () => {
    const q = sampleQuotation();
    q.groups[0].rate = null;
    expect(buildQuotationHtml(q, 'en', tr('en'), fonts)).toContain('—');
  });
});

describe('html helpers', () => {
  it('escapes and keeps line breaks', () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe(
      '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;',
    );
    expect(multiline('a\nb')).toBe('a<br/>b');
  });
});

describe('window drawings for the PDF', () => {
  it('produce a valid standalone SVG for every design of every category', () => {
    for (const cat of categories) {
      for (const d of cat.designs) {
        const svg = windowSvgMarkup(d.illustration);
        expect(svg.startsWith('<svg')).toBe(true);
        expect(svg.endsWith('</svg>')).toBe(true);
        expect(svg).not.toContain('NaN');
      }
    }
  });
  it('falls back safely for an unknown illustration', () => {
    expect(windowSvgMarkup({ kind: 'nonsense' })).toContain('<svg');
    expect(windowSvgMarkup(null)).toContain('<svg');
  });
});

describe('searchPattern', () => {
  it('removes characters that could change the filter, and ignores empty text', () => {
    expect(searchPattern('  Ram,esh (x) %_ ')).toBe('%Ram esh x%');
    expect(searchPattern('a),name.eq.x')).toBe('%a name.eq.x%');
    expect(searchPattern('   ')).toBeNull();
    expect(searchPattern('%%')).toBeNull();
  });
});

describe('quotation PDF logo', () => {
  const png =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==';
  const render = (logo?: string) =>
    buildQuotationHtml(sampleQuotation(), 'en', tr('en'), fonts, logo);

  it('prints the logo next to the business name', () => {
    const html = render(png);
    expect(html).toContain(`<img class="logo" src="${png}"`);
    expect(html.indexOf('class="logo"')).toBeLessThan(
      html.indexOf('Shree Aluminium'),
    );
  });

  it('has no picture when there is no logo', () => {
    expect(render()).not.toContain('<img');
    expect(render('')).not.toContain('<img');
  });

  it('never prints a logo that is not a small PNG/JPEG data URI', () => {
    for (const bad of [
      'https://example.test/logo.png',
      'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=',
      'data:image/png;base64,AAAA" onerror="alert(1)',
      ['java', 'script:alert(1)'].join(''),
    ]) {
      expect(render(bad)).not.toContain('<img');
    }
  });
});
