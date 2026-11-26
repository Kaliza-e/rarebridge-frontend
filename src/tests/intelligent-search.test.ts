/**
 * Comprehensive Intelligent Disease Search Test Suite
 *
 * Validates the 6-tier ranking engine, medical synonym resolution,
 * acronym matching, lay symptom/trait retrieval, typo tolerance,
 * and future Google Sheets disease template field compatibility.
 */

import { DiseaseSearchIndex } from "../app/utils/search/search-index";
import { SearchRank } from "../app/utils/search/types";
import { DISEASES } from "../app/data";

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(`[ASSERTION FAILED]: ${message}`);
  }
}

function runTests() {
  console.log("=== STARTING INTELLIGENT DISEASE SEARCH TEST SUITE ===\n");

  const searchIndex = new DiseaseSearchIndex(DISEASES);

  // -------------------------------------------------------------
  // TEST 1: Tier 1 - Exact Official Disease Name Matching
  // -------------------------------------------------------------
  console.log("Test 1: Tier 1 - Exact Official Disease Name Matching");
  {
    const results = searchIndex.search("Adrenoleukodystrophy");
    assert(results.length > 0, "Should find results for Adrenoleukodystrophy");
    assert(results[0].disease.name === "Adrenoleukodystrophy", "Top match must be Adrenoleukodystrophy");
    assert(results[0].rank === SearchRank.EXACT_OFFICIAL, `Expected EXACT_OFFICIAL, got ${results[0].rank}`);
    console.log("  ✓ Exact official name matched with Tier 1 rank");
  }

  // -------------------------------------------------------------
  // TEST 2: Tier 2 - Exact Common Name / Synonym Matching
  // -------------------------------------------------------------
  console.log("\nTest 2: Tier 2 - Common Name & Synonym Matching");
  {
    // "Lou Gehrig's disease" -> ALS
    const alsResults = searchIndex.search("Lou Gehrig's disease");
    assert(alsResults.length > 0, "Should find ALS via 'Lou Gehrig's disease'");
    assert(alsResults[0].disease.id.includes("als"), "Top match must be ALS");
    assert(alsResults[0].rank === SearchRank.EXACT_COMMON_SYNONYM, `Expected Tier 2 rank, got ${alsResults[0].rank}`);
    console.log(`  ✓ 'Lou Gehrig\\'s disease' -> ${alsResults[0].disease.name} (${alsResults[0].bestMatch.fieldLabel}: ${alsResults[0].bestMatch.termLabel})`);

    // "Butterfly skin disease" -> Epidermolysis Bullosa
    const ebResults = searchIndex.search("Butterfly Skin Disease");
    assert(ebResults.length > 0, "Should find EB via 'Butterfly Skin Disease'");
    assert(ebResults[0].disease.id.includes("eb") || ebResults[0].disease.id.includes("epidermolysis"), "Top match must be EB");
    console.log(`  ✓ 'Butterfly Skin Disease' -> ${ebResults[0].disease.name}`);
  }

  // -------------------------------------------------------------
  // TEST 3: Tier 3 - Partial Disease Name Matching
  // -------------------------------------------------------------
  console.log("\nTest 3: Tier 3 - Partial Disease Name Matching");
  {
    const results = searchIndex.search("Adreno");
    assert(results.length > 0, "Should find results for 'Adreno'");
    assert(results[0].disease.name === "Adrenoleukodystrophy", "Top match should be Adrenoleukodystrophy");
    assert(results[0].rank === SearchRank.PARTIAL_NAME_SYNONYM, `Expected Tier 3 rank, got ${results[0].rank}`);
    console.log("  ✓ Partial prefix 'Adreno' matched with Tier 3 rank");
  }

  // -------------------------------------------------------------
  // TEST 4: Tier 4 - Abbreviations & Acronyms
  // -------------------------------------------------------------
  console.log("\nTest 4: Tier 4 - Abbreviations & Acronyms");
  {
    const testCases: [string, string][] = [
      ["EB", "epidermolysis"],
      ["ALD", "adrenoleuko"],
      ["AMN", "adrenoleuko"],
      ["ALS", "als"],
      ["ACC", "adrenocortical"],
      ["MPS I", "mps-i"],
      ["AxD", "alexander"],
      ["DEB", "epidermolysis"],
    ];

    for (const [acronym, expectedIdSub] of testCases) {
      const results = searchIndex.search(acronym);
      assert(results.length > 0, `Should find disease for acronym '${acronym}'`);
      assert(
        results[0].disease.id.toLowerCase().includes(expectedIdSub) ||
        results[0].disease.name.toLowerCase().includes(expectedIdSub),
        `Acronym '${acronym}' expected '${expectedIdSub}', got '${results[0].disease.id}'`
      );
      assert(
        results[0].rank === SearchRank.ACRONYM_ABBREVIATION,
        `Expected Tier 4 rank for '${acronym}', got ${results[0].rank}`
      );
      console.log(`  ✓ Acronym '${acronym}' -> ${results[0].disease.name} (${results[0].bestMatch.fieldLabel}: ${results[0].bestMatch.termLabel})`);
    }
  }

  // -------------------------------------------------------------
  // TEST 5: Tier 5 - Fuzzy Matching & Typo Tolerance
  // -------------------------------------------------------------
  console.log("\nTest 5: Tier 5 - Fuzzy Matching & Typo Tolerance");
  {
    const typos: [string, string][] = [
      ["Adrenoleukodistrophy", "Adrenoleukodystrophy"], // i instead of y
      ["Epidermolisis", "Epidermolysis"],              // s instead of y
      ["Amyloidoisis", "Amyloidosis"],                // extra i
      ["Angiosarkoma", "Angiosarcoma"],                // k instead of c
    ];

    for (const [typo, expectedNameSub] of typos) {
      const results = searchIndex.search(typo);
      assert(results.length > 0, `Should find match for typo '${typo}'`);
      assert(
        results[0].disease.name.toLowerCase().includes(expectedNameSub.toLowerCase()),
        `Typo '${typo}' expected '${expectedNameSub}', got '${results[0].disease.name}'`
      );
      assert(
        results[0].rank === SearchRank.FUZZY_SPELLING,
        `Expected Tier 5 rank for typo '${typo}', got ${results[0].rank}`
      );
      console.log(`  ✓ Typo '${typo}' -> ${results[0].disease.name} (${results[0].bestMatch.fieldLabel}: similarity match)`);
    }
  }

  // -------------------------------------------------------------
  // TEST 6: Tier 6 - Lay Terminology & Descriptive Symptoms
  // -------------------------------------------------------------
  console.log("\nTest 6: Tier 6 - Lay Terminology, Symptoms & Characteristics");
  {
    // "fragile skin" -> Epidermolysis Bullosa
    const fragileResults = searchIndex.search("fragile skin");
    assert(fragileResults.length > 0, "Should find diseases for 'fragile skin'");
    assert(
      fragileResults[0].disease.id.includes("epidermolysis") || fragileResults[0].disease.id.includes("eb"),
      "Top match for 'fragile skin' must be EB"
    );
    console.log(`  ✓ Lay symptom 'fragile skin' -> ${fragileResults[0].disease.name} (${fragileResults[0].bestMatch.fieldLabel}: ${fragileResults[0].bestMatch.termLabel})`);

    // "bronze skin" -> Adrenoleukodystrophy (Addisonian hyperpigmentation)
    const bronzeResults = searchIndex.search("bronze skin");
    assert(bronzeResults.length > 0, "Should find ALD for 'bronze skin'");
    assert(
      bronzeResults[0].disease.id.includes("ald") || bronzeResults[0].disease.id.includes("adrenoleuko"),
      "Top match for 'bronze skin' must be ALD"
    );
    console.log(`  ✓ Lay trait 'bronze skin' -> ${bronzeResults[0].disease.name}`);

    // "floppy baby" -> Pompe Disease
    const floppyResults = searchIndex.search("floppy baby");
    assert(floppyResults.length > 0, "Should find Pompe for 'floppy baby'");
    assert(
      floppyResults[0].disease.id.includes("pompe"),
      "Top match for 'floppy baby' must be Pompe"
    );
    console.log(`  ✓ Lay term 'floppy baby' -> ${floppyResults[0].disease.name}`);
  }

  // -------------------------------------------------------------
  // TEST 7: Strict 6-Tier Ranking Hierarchy Verification
  // -------------------------------------------------------------
  console.log("\nTest 7: Strict 6-Tier Ranking Hierarchy Order");
  {
    assert(SearchRank.EXACT_OFFICIAL < SearchRank.EXACT_COMMON_SYNONYM, "Tier 1 must outrank Tier 2");
    assert(SearchRank.EXACT_COMMON_SYNONYM < SearchRank.PARTIAL_NAME_SYNONYM, "Tier 2 must outrank Tier 3");
    assert(SearchRank.PARTIAL_NAME_SYNONYM < SearchRank.ACRONYM_ABBREVIATION, "Tier 3 must outrank Tier 4");
    assert(SearchRank.ACRONYM_ABBREVIATION < SearchRank.FUZZY_SPELLING, "Tier 4 must outrank Tier 5");
    assert(SearchRank.FUZZY_SPELLING < SearchRank.RELATED_TERMINOLOGY, "Tier 5 must outrank Tier 6");
    console.log("  ✓ Strict numerical rank ordering (1 < 2 < 3 < 4 < 5 < 6) verified");
  }

  // -------------------------------------------------------------
  // TEST 8: Flexible Formatting (Spaces, Hyphens, Diacritics, Punctuation)
  // -------------------------------------------------------------
  console.log("\nTest 8: Flexible Formatting Handling");
  {
    const formatVariations = [
      "  eb  ",
      "e-b",
      "E.B.",
      "a-l-d",
      "Lou   Gehrig's   Disease",
    ];

    for (const variant of formatVariations) {
      const results = searchIndex.search(variant);
      assert(results.length > 0, `Variation '${variant}' must return matches`);
      console.log(`  ✓ '${variant}' resolved -> ${results[0].disease.name}`);
    }
  }

  // -------------------------------------------------------------
  // TEST 9: Future Disease Template Compatibility
  // -------------------------------------------------------------
  console.log("\nTest 9: Future Disease Template Field Compatibility");
  {
    // Simulate future disease objects from Google Sheets with new `commonNames`, `alternativeNames`, `synonyms` fields
    const mockFutureCatalog = [
      {
        id: "future-test-condition-1",
        name: "Mucopolysaccharidosis Type I",
        category: "Metabolic Disorders",
        commonNames: ["Hurler-Scheie Syndrome", "Gargoylism (historical)"],
        alternativeNames: "MPS 1, Alpha-L-Iduronidase Deficiency",
        synonyms: ["IDUA Deficiency"],
      },
      {
        id: "future-test-condition-2",
        name: "Classical Ehlers-Danlos Syndrome",
        category: "Connective Tissue Disorders",
        commonNames: ["Rubber Man Syndrome", "Hypermobile Skin"],
        alternativeNames: "cEDS, EDS Type I",
      },
    ];

    const futureSearchIndex = new DiseaseSearchIndex(mockFutureCatalog as any);

    // Search by future `commonNames`
    const hurlerResults = futureSearchIndex.search("Hurler-Scheie Syndrome");
    assert(hurlerResults.length > 0, "Should find disease by future commonNames field");
    assert(hurlerResults[0].disease.id === "future-test-condition-1", "Match must be Mucopolysaccharidosis Type I");
    assert(
      hurlerResults[0].bestMatch.field === "common_name" || hurlerResults[0].bestMatch.field === "synonym",
      `Expected common_name field match, got ${hurlerResults[0].bestMatch.field}`
    );
    console.log(`  ✓ Future field 'commonNames' successfully indexed -> ${hurlerResults[0].disease.name} (${hurlerResults[0].bestMatch.fieldLabel}: ${hurlerResults[0].bestMatch.termLabel})`);

    // Search by future `alternativeNames`
    const cedsResults = futureSearchIndex.search("cEDS");
    assert(cedsResults.length > 0, "Should find disease by future alternativeNames field");
    assert(cedsResults[0].disease.id === "future-test-condition-2", "Match must be Classical Ehlers-Danlos Syndrome");
    console.log(`  ✓ Future field 'alternativeNames' successfully indexed -> ${cedsResults[0].disease.name}`);

    // Search by future historical common name
    const rubberResults = futureSearchIndex.search("Rubber Man Syndrome");
    assert(rubberResults.length > 0, "Should find condition by historical common name");
    assert(rubberResults[0].disease.id === "future-test-condition-2", "Match must be EDS");
    console.log(`  ✓ Future historical nickname successfully resolved -> ${rubberResults[0].disease.name}`);
  }

  console.log("\n=======================================================");
  console.log("  ALL INTELLIGENT SEARCH TESTS PASSED SUCCESSFULLY! ✓");
  console.log("=======================================================");
}

runTests();
