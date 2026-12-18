import type {
  CompiledRule,
  RuleDefinition,
  RuleIssue,
} from '@/core/calculation';

/** Illustration settings that drive the parametric SVG, e.g. {kind:'sliding', tracks:2}. */
export type Illustration = Record<string, unknown>;

export interface DesignConfig {
  id: string;
  key: string;
  name: string;
  nameGu: string | null;
  /** Index of the rule input block this design fills (0 = first block). */
  blockIndex: number;
  illustration: Illustration;
}

export interface CategoryConfig {
  id: string;
  key: string;
  name: string;
  nameGu: string | null;
  displayOrder: number;
  designs: DesignConfig[];
  ruleId: string;
  ruleVersion: number;
  rule: RuleDefinition;
  /** Validated, ready-to-run rule. Not serialised into the cache. */
  compiled: CompiledRule;
  /** The user's rates: parameter cell -> value (defaults merged with the user's edits). */
  rates: Record<string, number>;
}

export interface InvalidCategory {
  key: string;
  issues: RuleIssue[];
}

export interface LoadedConfig {
  categories: CategoryConfig[];
  /** Categories that were left out because their rule is missing or invalid. */
  invalid: InvalidCategory[];
}

/** Shape of one product_categories row with its embedded children, as returned by Supabase. */
export interface RawCategoryRow {
  id: string;
  key: string;
  name: string;
  name_gu: string | null;
  display_order: number;
  is_active: boolean;
  window_designs: Array<{
    id: string;
    key: string;
    name: string;
    name_gu: string | null;
    block_index: number;
    illustration: Illustration;
    display_order: number;
    is_active: boolean;
  }>;
  calculation_rules: Array<{
    id: string;
    version: number;
    definition: RuleDefinition;
    is_active: boolean;
  }>;
  /** numeric columns may arrive as strings from PostgREST */
  material_rates: Array<{
    cell: string;
    label: string;
    value: number | string;
  }>;
}
