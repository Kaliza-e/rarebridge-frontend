/**
 * Disease Search Adapter
 *
 * Normalizes any disease object (from Google Sheets, REST API, or static fallback)
 * into a structured, highly indexable SearchableDisease entity.
 *
 * Designed specifically for forward-compatibility with future disease template fields
 * (e.g., Common Names, Alternative Names, Synonyms, Diagnostic Codes) without requiring
 * template changes or search engine rewrites.
 */

import { SearchableDisease } from './types';
import { normalizeText, normalizeCompact, tokenize } from './normalizer';
import { DISEASE_KNOWLEDGE_BASE, DiseaseKnowledgeEntry } from './disease-knowledge';

/**
 * Safely parses string, array, or comma/semicolon/newline-delimited text into unique string array
 */
function parseStringArray(input: any): string[] {
  if (!input) return [];

  if (Array.isArray(input)) {
    return Array.from(
      new Set(
        input
          .map((item) => (typeof item === 'string' ? item.trim() : String(item?.name || item?.title || '').trim()))
          .filter((s) => s.length > 0)
      )
    );
  }

  if (typeof input === 'string') {
    return Array.from(
      new Set(
        input
          .split(/[,;\n•|]+/)
          .map((s) => s.trim().replace(/^[-*•]\s*/, ''))
          .filter((s) => s.length > 0)
      )
    );
  }

  return [];
}

/**
 * Extracts parenthesized acronyms or aliases from names like "Adrenoleukodystrophy (ALD)"
 */
function extractParenthesizedAliases(name: string): { cleanName: string; aliases: string[] } {
  if (!name) return { cleanName: '', aliases: [] };

  const aliases: string[] = [];
  const parenMatches = name.match(/\(([^)]+)\)/g);

  if (parenMatches) {
    for (const match of parenMatches) {
      const inside = match.slice(1, -1).trim();
      if (inside.length >= 2 && inside.length <= 40) {
        aliases.push(inside);
      }
    }
  }

  const cleanName = name.replace(/\([^)]+\)/g, '').trim().replace(/\s+/g, ' ');
  return { cleanName, aliases };
}

/**
 * Finds matching curated medical knowledge for a disease
 */
function findCuratedKnowledge(name: string, id: string): DiseaseKnowledgeEntry | undefined {
  const normName = normalizeText(name);
  const normId = normalizeText(id);
  const compactId = normalizeCompact(id);

  return DISEASE_KNOWLEDGE_BASE.find((entry) => {
    return entry.matchKeys.some((key) => {
      const normKey = normalizeText(key);
      const compactKey = normalizeCompact(key);

      // Exact matches on name, id, or compact forms
      if (
        normName === normKey ||
        normId === normKey ||
        compactId === compactKey
      ) {
        return true;
      }

      // For short acronym keys (<= 4 chars, e.g. "acc", "eb", "ald"), require whole-word boundary
      // to avoid accidental substring matches (e.g. "saccharidosis" containing "acc")
      if (normKey.length <= 4) {
        const wordRegex = new RegExp(`\\b${normKey}\\b`, 'i');
        return wordRegex.test(normName) || wordRegex.test(normId);
      }

      // For longer descriptive keys, allow substring matching
      return normName.includes(normKey) || normKey.includes(normName);
    });
  });
}

/**
 * Adapts raw disease record into an extensible SearchableDisease representation
 */
export function createSearchableDisease(disease: any): SearchableDisease {
  const rawId = String(disease?.id || disease?.diseaseNumber || '').trim();
  const rawNumber = String(disease?.diseaseNumber || disease?.id || '').trim();
  const rawName = String(disease?.name || '').trim();

  const { cleanName, aliases: nameAliases } = extractParenthesizedAliases(rawName);
  const officialName = cleanName || rawName;
  const normalizedName = normalizeText(officialName);

  // 1. Future Template Fields Compatibility
  // Consumes commonNames, alternativeNames, synonyms, otherNames, aliases
  const futureCommonNames = [
    ...parseStringArray(disease?.commonNames),
    ...parseStringArray(disease?.alternativeNames),
    ...parseStringArray(disease?.commonName),
    ...parseStringArray(disease?.alternativeName),
    ...parseStringArray(disease?.otherNames),
    ...parseStringArray(disease?.aliases),
  ];

  const futureSynonyms = [
    ...parseStringArray(disease?.synonyms),
    ...parseStringArray(disease?.synonym),
    ...parseStringArray(disease?.medicalSynonyms),
  ];

  const futureAcronyms = [
    ...parseStringArray(disease?.acronyms),
    ...parseStringArray(disease?.abbreviations),
  ];

  // 2. Curated Medical Knowledge Matching
  const knowledge = findCuratedKnowledge(officialName, rawId);

  // 3. Subtypes Extraction from Structured or Unstructured Data
  const subtypesSet = new Set<string>();
  if (knowledge?.subtypes) {
    knowledge.subtypes.forEach((s) => subtypesSet.add(s));
  }
  if (Array.isArray(disease?.types)) {
    disease.types.forEach((t: any) => {
      const tName = typeof t === 'string' ? t : t?.type || t?.title || t?.stage;
      if (tName) subtypesSet.add(String(tName).trim());
    });
  }
  if (Array.isArray(disease?.typesStructured)) {
    disease.typesStructured.forEach((t: any) => {
      if (t?.title) subtypesSet.add(String(t.title).trim());
    });
  }

  // 4. Symptoms & Clinical Traits Extraction
  const symptomsSet = new Set<string>();
  if (knowledge?.symptomsAndTraits) {
    knowledge.symptomsAndTraits.forEach((s) => symptomsSet.add(s));
  }
  if (Array.isArray(disease?.symptoms)) {
    disease.symptoms.forEach((s: any) => {
      const sName = typeof s === 'string' ? s : s?.name || s?.description;
      if (sName) symptomsSet.add(String(sName).trim());
    });
  }
  if (Array.isArray(disease?.symptomsStructured)) {
    disease.symptomsStructured.forEach((s: any) => {
      if (s?.name) symptomsSet.add(String(s.name).trim());
    });
  }

  // 5. Genes, Biomarkers & Diagnostic Clues
  const genesSet = new Set<string>();
  if (knowledge?.genesAndBiomarkers) {
    knowledge.genesAndBiomarkers.forEach((g) => genesSet.add(g));
  }
  if (Array.isArray(disease?.diagnosis)) {
    disease.diagnosis.forEach((d: any) => {
      const dName = typeof d === 'string' ? d : d?.name || d?.what;
      if (dName) genesSet.add(String(dName).trim());
    });
  }
  if (disease?.orphaCode) genesSet.add(`ORPHA:${disease.orphaCode}`);
  if (disease?.omimNumber) genesSet.add(`OMIM:${disease.omimNumber}`);

  // 6. Assemble Common Names and Synonyms with deduplication
  const commonNames = Array.from(
    new Set([
      ...futureCommonNames,
      ...(knowledge?.commonNames || []),
    ])
  ).filter((cn) => normalizeText(cn) !== normalizedName);

  const synonyms = Array.from(
    new Set([
      ...nameAliases,
      ...futureSynonyms,
      ...(knowledge?.synonyms || []),
    ])
  ).filter((s) => normalizeText(s) !== normalizedName);

  const acronyms = Array.from(
    new Set([
      ...nameAliases.filter((a) => a.length <= 6 && a.toUpperCase() === a),
      ...futureAcronyms,
      ...(knowledge?.acronyms || []),
    ])
  );

  // 7. Categories
  const category = String(disease?.category || 'General Rare Disease').trim();
  const categories = Array.from(
    new Set([
      category,
      ...parseStringArray(disease?.categories),
      ...parseStringArray(disease?.categoryBadges),
    ])
  );

  // 8. Overview Text Snippet
  const overviewText =
    typeof disease?.overview === 'string'
      ? disease.overview
      : typeof disease?.overview?.simple === 'string'
      ? `${disease.overview.simple} ${disease.overview.medical || ''}`
      : String(disease?.shortDesc || '');

  return {
    id: rawId,
    diseaseNumber: rawNumber,
    officialName,
    normalizedName,
    commonNames,
    synonyms,
    acronyms,
    subtypes: Array.from(subtypesSet),
    genesAndBiomarkers: Array.from(genesSet),
    symptomsAndCharacteristics: Array.from(symptomsSet),
    category,
    categories,
    overviewSnippet: overviewText.slice(0, 500),
    raw: disease,
  };
}
