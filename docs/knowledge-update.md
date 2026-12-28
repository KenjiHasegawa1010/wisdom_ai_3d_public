# Knowledge library update

<!-- wisdom-ai-current-docs:start -->
### Current reference library

- knowledge/records.json: 150 reference records across 19 domains.
- Bilingual descriptions, evidence, definitions, interpretations and applications are distinguished. Source review, publication rights, specialist review and live LLM evaluation are separate.
- UI language changes never translate or rewrite the reference file.
- My Knowledge stores arbitrary-language user notes in a separate local database. It does not modify records.json.

Earlier update notes below are historical.
<!-- wisdom-ai-current-docs:end -->

### Updated reference library

- **150 bilingual reference records** across 19 domains: classical philosophy, ethics, psychology, education, and practical work/life perspectives.
- Source synopsis, definition, interpretation, application, limitations and provenance are distinguished.
- Source review: 137 named passages checked, 12 abstracts checked, 1 other source or bibliographic review stages. Publication rights, specialist review and live LLM answer validation remain separate tasks.
- The application continues to load the single `knowledge/records.json` file. The runtime retrieval algorithm is unchanged.

See [source register](reference-sources.csv). No model calls or live-answer evaluation performed by the installer.
