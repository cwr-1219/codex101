import type { LexiconCategoryKey, LexiconRule } from './listingLexicon'

export interface ProhibitedMatch {
  ruleId: string
  term: string
  matchedText: string
  category: LexiconCategoryKey
  severity: 'high' | 'medium'
  reason: string
  suggestion: string
  safeReplacement?: string
  start: number
  end: number
}

export interface TextSegment {
  text: string
  isMatch: boolean
  match?: ProhibitedMatch
}

export interface ProhibitedUniqueTerm {
  ruleId: string
  term: string
  category: LexiconCategoryKey
  severity: 'high' | 'medium'
  count: number
  reason: string
  suggestion: string
  safeReplacement?: string
}

export interface ProhibitedScanResult {
  matches: ProhibitedMatch[]
  segments: TextSegment[]
  summary: {
    totalHits: number
    highCount: number
    mediumCount: number
    byCategory: Record<LexiconCategoryKey, number>
    uniqueTerms: ProhibitedUniqueTerm[]
  }
}

export interface SearchTermsResult {
  rawText: string
  bytes: number
  maxBytes: number
  remainingBytes: number
  overBytes: number
  status: 'empty' | 'ok' | 'warning' | 'exceeded'
  redundantPunctuation: string[]
  duplicateTokens: string[]
  optimizedText: string
  optimizedBytes: number
  safeTruncatedText: string
  safeTruncatedBytes: number
}

export interface ListingFields {
  title: string
  bullets: string
  description: string
  searchTerms: string
}

export interface KeywordFieldHits {
  title: number
  bullets: number
  description: number
  searchTerms: number
}

export interface KeywordCoverageItem {
  keyword: string
  covered: boolean
  totalHits: number
  hits: KeywordFieldHits
  matchedFields: Array<keyof ListingFields>
}

export interface CoverageResult {
  totalKeywords: number
  coveredCount: number
  uncoveredCount: number
  titleCoveredCount: number
  coverageRate: number
  items: KeywordCoverageItem[]
  uncoveredKeywords: string[]
}

export type ListingPlatform = 'amazon' | 'shopify' | 'tiktok'

export interface FullAnalysisInput {
  fields: ListingFields
  keywords: string
  platform?: ListingPlatform
  customStopWords?: string
}

export interface FullAnalysisResult {
  platform: ListingPlatform
  scans: Record<keyof ListingFields, ProhibitedScanResult>
  overallRisk: {
    totalHits: number
    highCount: number
    mediumCount: number
    level: 'safe' | 'warning' | 'danger'
  }
  searchTerms: SearchTermsResult
  coverage: CoverageResult
}

export declare function scanProhibitedWords(
  text: string,
  lexicon?: LexiconRule[],
): ProhibitedScanResult

export declare function analyzeSearchTerms(
  rawText: string,
  maxBytes?: number,
): SearchTermsResult

export declare function parseKeywordList(rawKeywords: string): string[]

export declare function analyzeKeywordCoverage(
  fields: ListingFields,
  rawKeywords: string,
): CoverageResult

export declare function analyzeFullListing(input: FullAnalysisInput): FullAnalysisResult

export declare function formatDiagnosticMarkdown(result: FullAnalysisResult): string
