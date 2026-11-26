/**
 * Core Types for RareBridge Intelligent Disease Search
 */

export enum SearchRank {
  /** 1. Exact official disease-name match */
  EXACT_OFFICIAL = 1,
  /** 2. Exact common-name and synonym match */
  EXACT_COMMON_SYNONYM = 2,
  /** 3. Partial name and synonym match */
  PARTIAL_NAME_SYNONYM = 3,
  /** 4. Abbreviation and acronym match */
  ACRONYM_ABBREVIATION = 4,
  /** 5. Fuzzy spelling match */
  FUZZY_SPELLING = 5,
  /** 6. Related terminology, symptom, and descriptive semantic match */
  RELATED_TERMINOLOGY = 6,
}

export type MatchFieldType =
  | 'official_name'
  | 'common_name'
  | 'synonym'
  | 'acronym'
  | 'subtype'
  | 'gene_biomarker'
  | 'symptom_characteristic'
  | 'category'
  | 'overview';

export interface SearchMatchDetail {
  rank: SearchRank;
  field: MatchFieldType;
  matchedText: string;
  sourceText: string;
  score: number;
  highlightIndices?: [number, number];
}

export interface SearchResult<T = any> {
  disease: T;
  rank: SearchRank;
  score: number;
  bestMatch: SearchMatchDetail;
  allMatches: SearchMatchDetail[];
  matchedTermLabel: string;
  matchedFieldLabel: string;
}

export interface SearchableDisease {
  id: string;
  diseaseNumber: string;
  officialName: string;
  normalizedName: string;
  /** Future template field support: multiple common or alternative names */
  commonNames: string[];
  /** Medical synonyms, historical designations, scientific synonyms */
  synonyms: string[];
  /** Standard abbreviations & acronyms (e.g. EB, ALD, ALS, ACC, AxD, MPS I) */
  acronyms: string[];
  /** Subtypes & phenotypic variants (e.g. AMN, Hurler, Scheie) */
  subtypes: string[];
  /** Associated genes, proteins, and clinical biomarkers (e.g. ABCD1, VLCFA, GAA) */
  genesAndBiomarkers: string[];
  /** Common descriptive phrases, key symptoms, and lay terminology (e.g. "fragile skin", "bronze skin") */
  symptomsAndCharacteristics: string[];
  /** Disease categories */
  category: string;
  categories: string[];
  /** Text from overview */
  overviewSnippet: string;
  /** Original raw disease object reference */
  raw: any;
}

export interface SearchOptions {
  category?: string;
  status?: string;
  limit?: number;
  fuzzyThreshold?: number;
  includeLowConfidence?: boolean;
}
