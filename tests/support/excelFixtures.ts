import fs from 'fs';
import path from 'path';
import type { RuleDefinition } from '@/core/calculation';

const ROOT = path.resolve(__dirname, '../..');
export const RULES_DIR = path.join(ROOT, 'supabase/seed/rules');
const ORIGINAL_DIR = path.join(ROOT, 'tests/fixtures/excel');
const APPROVED_DIR = path.join(ROOT, 'tests/fixtures/excel-approved');

export interface Fixture {
  id: string;
  description: string;
  /** null = blank cell */
  inputs: Record<string, number | null>;
  parameterOverrides: Record<string, number>;
  expected: Record<string, number | string>;
}
export interface FixtureFile {
  sheet: string;
  tolerance: number;
  fixtures: Fixture[];
}

const readJson = <T>(file: string): T =>
  JSON.parse(fs.readFileSync(file, 'utf8')) as T;

export const ruleSlugs = (): string[] =>
  fs
    .readdirSync(RULES_DIR)
    .filter(f => f.endsWith('.rule.json'))
    .map(f => f.replace('.rule.json', ''));

export const loadRule = (slug: string): RuleDefinition =>
  readJson<RuleDefinition>(path.join(RULES_DIR, `${slug}.rule.json`));

/** Fixtures from the ORIGINAL workbook (Excel exactly as received). */
export const loadOriginalFixtures = (slug: string): FixtureFile =>
  readJson<FixtureFile>(path.join(ORIGINAL_DIR, `${slug}.fixtures.json`));

/**
 * Fixtures for the rule as shipped: the approved-corrections workbook copy for sheets with an
 * approved correction (I-21), otherwise the original workbook's fixtures.
 */
export function loadShippedFixtures(
  slug: string,
  rule: RuleDefinition,
): FixtureFile {
  return rule.corrections && rule.corrections.length > 0
    ? readJson<FixtureFile>(path.join(APPROVED_DIR, `${slug}.fixtures.json`))
    : loadOriginalFixtures(slug);
}

/** The rule with every approved correction undone: must reproduce the original Excel exactly. */
export function withOriginalFormulas(rule: RuleDefinition): RuleDefinition {
  const formulas = { ...rule.formulas };
  for (const c of rule.corrections ?? []) {
    formulas[c.cell] = c.original;
  }
  return { ...rule, formulas, corrections: [] };
}
