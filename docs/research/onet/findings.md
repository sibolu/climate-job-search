# Research Findings Directory

Succinct human index of research across this repo.
- **Shortlist of decided near-term sources:** [`prioritized_data.csv`](prioritized_data.csv) *(curated across topics — updated manually or on explicit request)*
- **Per-topic research folders:** `research/<topic>/` (each contains an agent research `.md` log + its own topic `.csv` tables if applicable)

---

## Research Index

| Topic | Date | Key Takeaways | Topic CSVs | Agent Log |
|---|---|---|---|---|
| **O*NET 31.0 Schema & Graph Traversal** | 2026-12-03 | Use local O*NET 31.0 SQLite (`923` rated occs). Multi-layer IDF graph (`DWA + IWA + Software + Curated`) surfaces climate-adjacent roles missed by O*NET's curated links; IWA rollup fixes cross-domain DWA blind spots. O*NET has no active climate sector taxonomy. | *(None — local O*NET DB + scripts in `research/onet/`)* | [`research/onet/onet.md`](research/onet/onet.md) |
| **Climate Datasets, Crosswalks & Top Companies** | 2026-12-03 | Cataloged 43 climate/green datasets (top joins: O*NET Green Topics, ESCO Green Skills, archived O*NET 24.1, World Bank), 10 crosswalks (O*NET, BLS NEM/OEWS, NAICS/ISIC), 21 top-company sources (Greenhouse/Lever/Ashby APIs, YC-OSS, SBIR, USAspending, thematic ETFs), and 14 excluded/gap sources. | [`prioritized-datasets.csv`](research/climate-datasets/prioritized-datasets.csv) (43), [`crosswalk-infrastructure.csv`](research/climate-datasets/crosswalk-infrastructure.csv) (10), [`excluded-and-notable-gaps.csv`](research/climate-datasets/excluded-and-notable-gaps.csv) (14), [`top-company-sources.csv`](research/climate-datasets/top-company-sources.csv) (21) | [`research/climate-datasets/climate-datasets.md`](research/climate-datasets/climate-datasets.md) |
| **Public Job Postings & Title Benchmarks** | 2026-12-03 | Best 2025–2026 open validation stack pairs **DOL OFLC FY2026** (ground-truth SOC codes, Public Domain) with multi-ATS Parquet dumps (`HeadcountLabs/job-postings` ODbL, `elliottdehn/open-jobs` CC0, `edwarddgao/open-apply-jobs` MIT), **USAJOBS** & **Canada Job Bank** (non-tech breadth), and **World Bank 695 green titles** (climate boards lack open APIs). Avoid synthetic Kaggle sets and circular O*NET lists. | [`job-posting-datasets.csv`](research/job-postings/job-posting-datasets.csv) (20), [`title-benchmarks-and-taxonomies.csv`](research/job-postings/title-benchmarks-and-taxonomies.csv) (12), [`climate-and-green-validation.csv`](research/job-postings/climate-and-green-validation.csv) (9), [`excluded-dead-ends-and-traps.csv`](research/job-postings/excluded-dead-ends-and-traps.csv) (17) | [`research/job-postings/job-postings.md`](research/job-postings/job-postings.md) |

---

## Key Open Questions

- **Non-technical role generalization:** Validate the O*NET multi-layer subgraph weights and noise filters (`DWA+IWA > 0.05`, Job Zone gating) on a non-technical role (see [`research/onet/onet.md`](research/onet/onet.md)).
- **Adaptation role tagging & 3-company-per-role mapping:** Public occupation datasets skew heavily toward mitigation; validate combining O*NET Green Topics + EU Taxonomy Annex II + LLM tagging over adaptation corpora, and prototype ATS API + NAICS role-to-company mapping (see [`research/climate-datasets/climate-datasets.md`](research/climate-datasets/climate-datasets.md)).
- **Backfill pending search logs:** Migrate remaining research findings from chat logs into `research/<topic>/` folders and link them above.
