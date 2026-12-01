# Capstone Compass

**An AI research mentor that helps students plan, analyse (with jamovi) and write higher-quality capstone projects.**

AICW Fellowship 2.0 (AI Careers for Women – LinkedIn Fellowship) · Edunet Foundation with Microsoft, LinkedIn and SAP
Author: **Sheetal Thomas**, Associate Professor, Faculty of Management Studies, Parul Institute of Management and Research, Parul University

- **Live app (full AI features):** https://claude.ai/artifact/6uoQ8Ho4icb3bVBwFQXSsx
- **Offline / rule-based version:** open [`app/index.html`](app/index.html) in any browser, or use the GitHub Pages link once Pages is switched on (see below)
- **Demo video:** _add your link here_

---

## The problem

Most UG and PG students must complete a quantitative capstone project, but many have had little training in research design or statistics. The same errors appear every year:

- vague research questions and hypotheses that cannot be tested;
- the wrong statistical test (e.g. a t-test on three groups), with assumptions never checked;
- messy survey exports (missing codes like `99`, `"female "` vs `"Female"`, wrong measurement types);
- results pasted without correct interpretation or APA-style effect sizes.

jamovi is free and open source, but it assumes the user already knows which analysis to run. General chatbots are not tied to jamovi, do not check the student's data, and make ghost-writing easy.

## The solution

Capstone Compass guides a student through five stages:

| # | Module | What it does | Engine |
|---|--------|--------------|--------|
| 1 | **Plan** | Topic → research question, objectives, H0/H1 hypotheses linked to jamovi tests, variables with jamovi measure types, design, sampling, ethics | Claude (structured JSON) |
| 2 | **Choose test** | 4 questions → recommended test, exact jamovi menu path, options to tick, assumptions, reporting format, fallback; sample size planner (Cochran + power) | Rule-based (works offline) |
| 3 | **Check data** | Upload CSV → variable profile, jamovi measure types, missing values, `99`-type codes, inconsistent labels, skew, outliers → cleaned CSV + codebook. Data never leaves the browser | Rule-based (works offline) |
| 4 | **Interpret** | Paste jamovi output → plain-language meaning, assumption check, APA 7 paragraph, caution; offline APA sentence builder and effect-size guide | Claude + rule-based |
| 5 | **Write & review** | Research mentor chat that knows the design; weighted 18-item examiner-style quality checklist | Claude + rule-based |

**Design principle:** statistical guidance is deterministic and explainable; the language model is used only where language understanding is needed, and is prompted to **coach, not ghost-write** (structure and `[placeholders]`, no invented references or statistics).

## Screenshots

| Plan | Choose test | Check data |
|---|---|---|
| ![Plan](docs/screenshots/1-plan.jpg) | ![Choose test](docs/screenshots/2-choose-test.jpg) | ![Check data](docs/screenshots/3-check-data.jpg) |

| Interpret | Write & review |
|---|---|
| ![Interpret](docs/screenshots/4-interpret.jpg) | ![Write & review](docs/screenshots/5-write-review.jpg) |

## Repository structure

```
capstone-compass/
├── index.html                 # redirects to app/ (for GitHub Pages)
├── app/
│   └── index.html             # the complete single-page application (HTML + CSS + JS)
├── data/
│   ├── example_survey_raw.csv     # generated survey, 60 rows × 12 columns, with planted errors
│   ├── example_survey_jamovi.csv  # cleaned, jamovi-ready output of the Check data module
│   └── example_survey_codebook.md # codebook produced by the tool
├── docs/
│   ├── AICW_Fellowship2_Project_Synopsis_Capstone_Compass.docx / .pdf
│   ├── AICW_Fellowship2_Final_Project_Report_Capstone_Compass.docx / .pdf
│   ├── screenshots/           # one screenshot per module
│   ├── diagrams/              # DFD level 0 and level 1 (PNG + Graphviz source)
│   └── prompts.md             # the AI prompts used
├── tests/
│   └── run_tests.js           # automated checks of the test advisor and data checker
└── LICENSE
```

## How to run

**Option 1, no installation:** download the repository and double-click `app/index.html`. The Choose test, Check data, APA builder and checklist modules work fully offline. AI features show "AI: offline mode".

**Option 2, GitHub Pages:** in this repository go to **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)` → Save**. After a minute the app is live at `https://<your-username>.github.io/capstone-compass/`.

**Option 3, full AI features:** open the live link above. The AI features call Claude through the claude.ai artifact runtime, so no API key is needed.

**Run the tests** (needs [Node.js](https://nodejs.org)):

```bash
node tests/run_tests.js
```

Current result: **21 passed, 0 failed**. The script also reports one known gap (see Limitations).

## Results of internal testing

Tested on the generated survey in `data/` (60 responses, 12 variables, social media use, sleep quality and CGPA):

- The data checker found every planted problem: 3 missing cells (blank, blank, `NA`), one `99` missing code in SQ3, and inconsistent Gender labels in 6 rows. It produced a cleaned file with 3 Gender categories and 57 complete cases.
- Measure types were assigned correctly for all 12 variables (2 ID, 2 Nominal, 5 Ordinal, 3 Continuous).
- The test advisor returned the textbook-correct jamovi analysis in all 13 automated scenarios.
- **Gap found:** 4 CGPA values above 10 (on a 10-point scale) are not flagged. A range-check rule is planned.

## Tools and technologies

- **Claude (Anthropic)**: research design builder, output interpretation, mentor chat
- **jamovi** (+ `medmod` module): the statistics software students use for the analysis
- **HTML, CSS, JavaScript**: single-file web app; all data processing happens in the browser
- **Node.js**: automated tests · **Graphviz**: data flow diagrams · **GitHub**: version control and hosting

## Responsible AI and data

- Student data is processed only in the browser and is never uploaded.
- The example dataset is synthetic; it contains no real person's data.
- AI output is labelled as a draft to verify; core statistical advice is rule-based.
- Prompts forbid invented references and statistics and ask the student to write in their own words.
- The checklist includes declaring AI use as the institution requires.

## Limitations and future work

- Add range checks (e.g. CGPA ≤ 10) and automatic reverse-coding detection.
- Add more jamovi modules (GAMLj, jpower) and Hindi or Gujarati prompts.
- Add a guide dashboard showing checklist progress across a batch.
- Evaluate over a full semester with a comparison group.

## References

1. The jamovi project (2025). *jamovi* (Version 2.6) [Computer software]. https://www.jamovi.org
2. Cohen, J. (1988). *Statistical power analysis for the behavioral sciences* (2nd ed.). Erlbaum.
3. American Psychological Association (2020). *Publication manual* (7th ed.).
4. Cochran, W. G. (1977). *Sampling techniques* (3rd ed.). Wiley.
5. Miao, F., & Holmes, W. (2023). *Guidance for generative AI in education and research*. UNESCO. https://unesdoc.unesco.org/ark:/48223/pf0000386693

## Licence

MIT. See [LICENSE](LICENSE).
