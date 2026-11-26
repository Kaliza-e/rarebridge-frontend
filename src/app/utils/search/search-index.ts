/**
 * Intelligent Disease Search Index and Ranking Engine
 *
 * Implements strict 6-tier ranking architecture:
 * 1. Exact official disease-name matches
 * 2. Exact common-name and synonym matches
 * 3. Partial name and synonym matches
 * 4. Abbreviation and acronym matches
 * 5. Fuzzy spelling matches
 * 6. Related terminology and descriptive semantic matches
 *
 * Designed for extreme performance and scalability to 7,000+ conditions.
 */

import {
  SearchRank,
  SearchResult,
  SearchMatchDetail,
  SearchableDisease,
  SearchOptions,
} from './types';
import {
  normalizeText,
  normalizeCompact,
  tokenize,
  isFuzzyMatch,
} from './normalizer';
import { createSearchableDisease } from './adapter';

export class DiseaseSearchIndex {
  private searchableDiseases: SearchableDisease[] = [];

  constructor(diseases?: any[]) {
    if (diseases && diseases.length > 0) {
      this.index(diseases);
    }
  }

  /**
   * Builds or updates the in-memory search index
   */
  public index(diseases: any[]): void {
    this.searchableDiseases = diseases.map((d) => createSearchableDisease(d));
  }

  /**
   * Primary intelligent search method with 6-tier ranking
   */
  public search(query: string, options: SearchOptions = {}): SearchResult[] {
    const rawQuery = (query || '').trim();
    if (!rawQuery) {
      return this.getAll(options);
    }

    const normQuery = normalizeText(rawQuery);
    const compactQuery = normalizeCompact(rawQuery);
    const queryTokens = tokenize(rawQuery);

    if (!normQuery && !compactQuery) {
      return this.getAll(options);
    }

    const results: SearchResult[] = [];

    for (const item of this.searchableDiseases) {
      // Category filter check
      if (options.category && options.category !== 'All' && options.category !== 'all') {
        const targetCat = normalizeText(options.category);
        const hasCategory = item.categories.some((c) => {
          const normC = normalizeText(c);
          return normC === targetCat || normC.includes(targetCat) || targetCat.includes(normC);
        });
        if (!hasCategory) continue;
      }

      // Status filter check
      if (options.status && options.status !== 'All Status' && options.status !== 'all') {
        const itemStatus = String(item.raw?.researchStatus || '');
        if (itemStatus && itemStatus !== options.status) continue;
      }

      const match = this.evaluateDisease(item, normQuery, compactQuery, queryTokens, rawQuery);
      if (match) {
        results.push(match);
      }
    }

    // Sort strictly by rank (1 to 6), then by score descending, then alphabetically by official name
    results.sort((a, b) => {
      if (a.rank !== b.rank) {
        return a.rank - b.rank; // Lower rank number = higher priority
      }
      if (Math.abs(b.score - a.score) > 0.001) {
        return b.score - a.score;
      }
      return a.disease.name.localeCompare(b.disease.name);
    });

    if (typeof options.limit === 'number' && options.limit > 0) {
      return results.slice(0, options.limit);
    }

    return results;
  }

  /**
   * Evaluates a disease across all 6 tiers and assigns the best match
   */
  private evaluateDisease(
    d: SearchableDisease,
    normQuery: string,
    compactQuery: string,
    queryTokens: string[],
    rawQuery: string = ''
  ): SearchResult | null {
    const matches: SearchMatchDetail[] = [];

    // =========================================================================
    // TIER 1: Exact official disease-name matches (Rank 1, Base 1000)
    // =========================================================================
    if (d.normalizedName === normQuery) {
      matches.push({
        rank: SearchRank.EXACT_OFFICIAL,
        field: 'official_name',
        matchedText: d.officialName,
        sourceText: d.officialName,
        score: 1000,
      });
    }

    // =========================================================================
    // TIER 2: Exact common-name and synonym matches (Rank 2, Base 800)
    // =========================================================================
    for (const cn of d.commonNames) {
      if (normalizeText(cn) === normQuery) {
        matches.push({
          rank: SearchRank.EXACT_COMMON_SYNONYM,
          field: 'common_name',
          matchedText: cn,
          sourceText: cn,
          score: 850,
        });
      }
    }

    for (const syn of d.synonyms) {
      if (normalizeText(syn) === normQuery) {
        matches.push({
          rank: SearchRank.EXACT_COMMON_SYNONYM,
          field: 'synonym',
          matchedText: syn,
          sourceText: syn,
          score: 800,
        });
      }
    }

    // =========================================================================
    // TIER 3: Partial name and synonym matches (Rank 3, Base 600 - 700)
    // Note: If the query is an exact registered acronym for this disease, it is
    // an acronym match (Tier 4) and should not be preempted by partial subtype labels.
    // =========================================================================
    const isExactAcronymQuery = d.acronyms.some(
      (acr) => normalizeCompact(acr) === compactQuery || normalizeText(acr) === normQuery
    );

    if (!isExactAcronymQuery) {
      // Official name prefix / substring check
      if (d.normalizedName.startsWith(normQuery)) {
        matches.push({
          rank: SearchRank.PARTIAL_NAME_SYNONYM,
          field: 'official_name',
          matchedText: d.officialName,
          sourceText: d.officialName,
          score: 700 - (d.normalizedName.length - normQuery.length) * 0.5,
        });
      } else if (this.isWordBoundaryMatch(d.normalizedName, normQuery)) {
        matches.push({
          rank: SearchRank.PARTIAL_NAME_SYNONYM,
          field: 'official_name',
          matchedText: d.officialName,
          sourceText: d.officialName,
          score: 670,
        });
      } else if (normQuery.length >= 5 && d.normalizedName.includes(normQuery)) {
        matches.push({
          rank: SearchRank.PARTIAL_NAME_SYNONYM,
          field: 'official_name',
          matchedText: d.officialName,
          sourceText: d.officialName,
          score: 640,
        });
      }

      // Common names partial check
      for (const cn of d.commonNames) {
        const normCn = normalizeText(cn);
        if (normCn.startsWith(normQuery) || this.isWordBoundaryMatch(normCn, normQuery)) {
          matches.push({
            rank: SearchRank.PARTIAL_NAME_SYNONYM,
            field: 'common_name',
            matchedText: cn,
            sourceText: cn,
            score: 630,
          });
        } else if (normQuery.length >= 5 && normCn.includes(normQuery)) {
          matches.push({
            rank: SearchRank.PARTIAL_NAME_SYNONYM,
            field: 'common_name',
            matchedText: cn,
            sourceText: cn,
            score: 610,
          });
        }
      }

      // Synonyms & subtypes partial check
      for (const syn of d.synonyms) {
        const normSyn = normalizeText(syn);
        if (normSyn.startsWith(normQuery) || this.isWordBoundaryMatch(normSyn, normQuery)) {
          matches.push({
            rank: SearchRank.PARTIAL_NAME_SYNONYM,
            field: 'synonym',
            matchedText: syn,
            sourceText: syn,
            score: 620,
          });
        } else if (normQuery.length >= 5 && normSyn.includes(normQuery)) {
          matches.push({
            rank: SearchRank.PARTIAL_NAME_SYNONYM,
            field: 'synonym',
            matchedText: syn,
            sourceText: syn,
            score: 600,
          });
        }
      }

      for (const sub of d.subtypes) {
        const normSub = normalizeText(sub);
        if (normSub.startsWith(normQuery) || this.isWordBoundaryMatch(normSub, normQuery)) {
          matches.push({
            rank: SearchRank.PARTIAL_NAME_SYNONYM,
            field: 'subtype',
            matchedText: sub,
            sourceText: sub,
            score: 590,
          });
        } else if (normQuery.length >= 5 && normSub.includes(normQuery)) {
          matches.push({
            rank: SearchRank.PARTIAL_NAME_SYNONYM,
            field: 'subtype',
            matchedText: sub,
            sourceText: sub,
            score: 570,
          });
        }
      }
    }

    // =========================================================================
    // TIER 4: Abbreviation and acronym matches (Rank 4, Base 500)
    // =========================================================================
    for (const acr of d.acronyms) {
      const compactAcr = normalizeCompact(acr);
      const normAcr = normalizeText(acr);

      if (compactAcr === compactQuery || normAcr === normQuery) {
        matches.push({
          rank: SearchRank.ACRONYM_ABBREVIATION,
          field: 'acronym',
          matchedText: acr,
          sourceText: `${d.officialName} (${acr})`,
          score: 550,
        });
      } else if (compactAcr.startsWith(compactQuery) && compactQuery.length >= 2) {
        matches.push({
          rank: SearchRank.ACRONYM_ABBREVIATION,
          field: 'acronym',
          matchedText: acr,
          sourceText: `${d.officialName} (${acr})`,
          score: 520,
        });
      }
    }

    // Also check disease number / ID match (e.g. searching "1" or "4")
    const matchNumber =
      Boolean(d.diseaseNumber) &&
      (String(d.diseaseNumber) === normQuery || String(d.diseaseNumber) === rawQuery);
    if (matchNumber || d.id === normQuery) {
      matches.push({
        rank: SearchRank.ACRONYM_ABBREVIATION,
        field: 'official_name',
        matchedText: `#${d.diseaseNumber}`,
        sourceText: d.officialName,
        score: 500,
      });
    }

    // =========================================================================
    // TIER 5: Fuzzy spelling matches (Rank 5, Base 350 - 450)
    // =========================================================================
    if (normQuery.length >= 4) {
      // Fuzzy test against official name
      const nameFuzzy = isFuzzyMatch(normQuery, d.normalizedName);
      if (nameFuzzy.matched) {
        matches.push({
          rank: SearchRank.FUZZY_SPELLING,
          field: 'official_name',
          matchedText: d.officialName,
          sourceText: d.officialName,
          score: 400 + nameFuzzy.similarity * 50,
        });
      } else {
        // Test individual words in official name
        const officialWords = tokenize(d.officialName);
        for (const w of officialWords) {
          const wFuzzy = isFuzzyMatch(normQuery, w);
          if (wFuzzy.matched) {
            matches.push({
              rank: SearchRank.FUZZY_SPELLING,
              field: 'official_name',
              matchedText: d.officialName,
              sourceText: d.officialName,
              score: 380 + wFuzzy.similarity * 40,
            });
            break;
          }
        }
      }

      // Fuzzy test against common names & synonyms
      for (const cn of d.commonNames) {
        const cnFuzzy = isFuzzyMatch(normQuery, cn);
        if (cnFuzzy.matched) {
          matches.push({
            rank: SearchRank.FUZZY_SPELLING,
            field: 'common_name',
            matchedText: cn,
            sourceText: cn,
            score: 370 + cnFuzzy.similarity * 40,
          });
        }
      }

      for (const syn of d.synonyms) {
        const synFuzzy = isFuzzyMatch(normQuery, syn);
        if (synFuzzy.matched) {
          matches.push({
            rank: SearchRank.FUZZY_SPELLING,
            field: 'synonym',
            matchedText: syn,
            sourceText: syn,
            score: 360 + synFuzzy.similarity * 35,
          });
        }
      }
    }

    // =========================================================================
    // TIER 6: Related terminology, symptoms, and descriptive semantic matches (Rank 6, Base 150 - 250)
    // =========================================================================
    // Check key symptoms, characteristics, and lay terminology (e.g. "fragile skin", "bronze skin")
    for (const sym of d.symptomsAndCharacteristics) {
      const normSym = normalizeText(sym);
      if (normSym === normQuery) {
        matches.push({
          rank: SearchRank.RELATED_TERMINOLOGY,
          field: 'symptom_characteristic',
          matchedText: sym,
          sourceText: sym,
          score: 250,
        });
      } else if (normSym.includes(normQuery) || (normQuery.length >= 4 && normQuery.includes(normSym))) {
        matches.push({
          rank: SearchRank.RELATED_TERMINOLOGY,
          field: 'symptom_characteristic',
          matchedText: sym,
          sourceText: sym,
          score: 230,
        });
      } else if (queryTokens.length > 1 && queryTokens.every((t) => normSym.includes(t))) {
        matches.push({
          rank: SearchRank.RELATED_TERMINOLOGY,
          field: 'symptom_characteristic',
          matchedText: sym,
          sourceText: sym,
          score: 210,
        });
      }
    }

    // Check genes and biomarkers (e.g. "ABCD1", "VLCFA", "GAA")
    for (const gene of d.genesAndBiomarkers) {
      const normGene = normalizeText(gene);
      const compactGene = normalizeCompact(gene);
      if (normGene === normQuery || compactGene === compactQuery) {
        matches.push({
          rank: SearchRank.RELATED_TERMINOLOGY,
          field: 'gene_biomarker',
          matchedText: gene,
          sourceText: gene,
          score: 240,
        });
      } else if (normGene.includes(normQuery) || compactGene.includes(compactQuery)) {
        matches.push({
          rank: SearchRank.RELATED_TERMINOLOGY,
          field: 'gene_biomarker',
          matchedText: gene,
          sourceText: gene,
          score: 200,
        });
      }
    }

    // Check category match
    for (const cat of d.categories) {
      const normCat = normalizeText(cat);
      if (normCat === normQuery || normCat.includes(normQuery)) {
        matches.push({
          rank: SearchRank.RELATED_TERMINOLOGY,
          field: 'category',
          matchedText: cat,
          sourceText: cat,
          score: 180,
        });
      }
    }

    // Check overview snippet match
    if (normQuery.length >= 4 && normalizeText(d.overviewSnippet).includes(normQuery)) {
      matches.push({
        rank: SearchRank.RELATED_TERMINOLOGY,
        field: 'overview',
        matchedText: d.officialName,
        sourceText: d.overviewSnippet,
        score: 150,
      });
    }

    // If no matches found, return null
    if (matches.length === 0) return null;

    // Pick best match by lowest rank number (Tier 1 > Tier 2 > ...), then highest score
    matches.sort((a, b) => {
      if (a.rank !== b.rank) return a.rank - b.rank;
      return b.score - a.score;
    });

    const best = matches[0];
    const { termLabel, fieldLabel } = this.formatMatchLabels(best, d);

    return {
      disease: d.raw,
      rank: best.rank,
      score: best.score,
      bestMatch: best,
      allMatches: matches,
      matchedTermLabel: termLabel,
      matchedFieldLabel: fieldLabel,
    };
  }

  /**
   * Helper to check word-boundary match (e.g. "sclerosis" in "amyotrophic lateral sclerosis")
   */
  private isWordBoundaryMatch(text: string, query: string): boolean {
    const regex = new RegExp(`\\b${query}`, 'i');
    return regex.test(text);
  }

  /**
   * Friendly label formatter for matching results
   */
  private formatMatchLabels(
    detail: SearchMatchDetail,
    d: SearchableDisease
  ): { termLabel: string; fieldLabel: string } {
    switch (detail.field) {
      case 'official_name':
        return { termLabel: d.officialName, fieldLabel: 'Official Name' };
      case 'common_name':
        return { termLabel: detail.matchedText, fieldLabel: 'Common Name' };
      case 'synonym':
        return { termLabel: detail.matchedText, fieldLabel: 'Medical Synonym' };
      case 'acronym':
        return { termLabel: detail.matchedText, fieldLabel: 'Acronym / Abbreviation' };
      case 'subtype':
        return { termLabel: detail.matchedText, fieldLabel: 'Disease Subtype' };
      case 'gene_biomarker':
        return { termLabel: detail.matchedText, fieldLabel: 'Gene / Biomarker' };
      case 'symptom_characteristic':
        return { termLabel: detail.matchedText, fieldLabel: 'Related Trait / Symptom' };
      case 'category':
        return { termLabel: detail.matchedText, fieldLabel: 'Category' };
      default:
        return { termLabel: detail.matchedText, fieldLabel: 'Overview Match' };
    }
  }

  /**
   * Return all diseases without search query (applying category/status filters)
   */
  private getAll(options: SearchOptions): SearchResult[] {
    let list = this.searchableDiseases;

    if (options.category && options.category !== 'All' && options.category !== 'all') {
      const targetCat = normalizeText(options.category);
      list = list.filter((item) =>
        item.categories.some((c) => {
          const normC = normalizeText(c);
          return normC === targetCat || normC.includes(targetCat) || targetCat.includes(normC);
        })
      );
    }

    if (options.status && options.status !== 'All Status' && options.status !== 'all') {
      list = list.filter((item) => item.raw?.researchStatus === options.status);
    }

    const results: SearchResult[] = list.map((item) => ({
      disease: item.raw,
      rank: SearchRank.EXACT_OFFICIAL,
      score: 100,
      bestMatch: {
        rank: SearchRank.EXACT_OFFICIAL,
        field: 'official_name',
        matchedText: item.officialName,
        sourceText: item.officialName,
        score: 100,
      },
      allMatches: [],
      matchedTermLabel: item.officialName,
      matchedFieldLabel: 'Official Name',
    }));

    if (typeof options.limit === 'number' && options.limit > 0) {
      return results.slice(0, options.limit);
    }

    return results;
  }
}
