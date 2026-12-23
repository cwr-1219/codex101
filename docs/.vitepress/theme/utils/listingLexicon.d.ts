export type LexiconCategoryKey =
  | 'fda_medical'
  | 'ip_trademark'
  | 'exaggerated_claims'
  | 'restricted_policy'

export interface LexiconCategoryMeta {
  key: LexiconCategoryKey
  label: string
  badgeColor: 'red' | 'orange' | 'amber' | 'purple'
}

export interface LexiconRule {
  id: string
  term: string
  aliases?: string[]
  category: LexiconCategoryKey
  severity: 'high' | 'medium'
  reason: string
  suggestion: string
  safeReplacement?: string
}

export declare const LEXICON_CATEGORIES: Record<LexiconCategoryKey, LexiconCategoryMeta>
export declare const DEFAULT_PROHIBITED_LEXICON: LexiconRule[]
