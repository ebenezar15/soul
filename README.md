# Gospel & Soul Health: interactive study companion

An interactive learning app for Dr Bruce Wauchope's 59-session YouTube series
[The Gospel and Soul Health](https://www.youtube.com/playlist?list=PLlnEa82K_VxRy2zCSJf9dTm-mfIArp4rX)
(Perichoresis Australia / Trinityinyou).

Open `index.html` in any browser. It is a single self-contained file that works offline,
apart from the web font.

## What's inside

| View | What it does |
| --- | --- |
| **Home** | The overarching "love story" framework as an interactive cycle diagram, a 59-session progress strip, the volume and chapter structure, nine big ideas and the soul-healing pathway |
| **Course map** | A zoomable radial mind map: volumes, then chapters, then sessions |
| **Sessions** | For each of the 59 sessions: summary, quotes, linked Scriptures, a visual diagram (flowchart, cycle, contrast, hierarchy or layers), key ideas as a timeline, flip-card concepts, a case study, practices, private reflection journal and a quiz |
| **New creation** | An in-depth study: *If we are a new creation, why heal the soul and process past memories?* It includes a Venn synthesis, four lenses on “new creation”, a two-ages timeline, a Greek word study filterable by tense, Paul’s indicative/imperative pattern, a memory flowchart, eight biblical examples of processing the past, ten objections answered (each with what the critic gets right), a comparison table, a mind map, a practice guide with decision tree and guardrails, 23 annotated sources, reflection and a quiz |
| **Case studies** | Six extended multi-session case journeys, each with its own diagram, plus 59 session case studies |
| **Toolkit** | "What are you facing?" Twelve practical guides (anxiety, the inner critic, grief, unforgiveness, overthinking, addictive comforts, burnout, loneliness, conflict, trauma, religious fear, feeling far from God) with flow diagrams, steps, practices and sessions to revisit, plus every practice in the series in one searchable list |
| **Glossary** | Every key term, A to Z, searchable and linked to its sessions |
| **Quiz** | Ten random questions from the whole series or from one volume, with your best score saved |
| **Workbooks** | The four print editions below, with cover previews and links |

**Settings** (gear icon): seven colour schemes (Dawn, Olive Grove, Vine, River, Ember, Iris, Stone),
auto/light/dark appearance and three text sizes. Progress, reflections and preferences are kept in
your browser's local storage.

**Typeface:** Avenir Next. Devices that don't have it installed (most non-Apple devices) fall back
to Nunito Sans, a close free match loaded from Google Fonts, because Avenir Next is a licensed
font that can't be freely embedded.

## Print workbooks (graphic PDFs)

Four A4 editions in `workbooks/`, built from the same data as the app, with the same diagrams and a QR code to every video:

| Edition | Pages | For |
| --- | --- | --- |
| `Gospel-and-Soul-Health-Presenter-Guide.pdf` | 141 | Leaders: course pathways, facilitation principles, and a two-page plan per session (objectives, timing bar, talking points, whiteboard diagram, discussion with facilitator notes, activity, closing, answer key) |
| `Gospel-and-Soul-Health-Helper-Guide.pdf` | 41 | Mentors and prayer ministers: role and listening skills, boundaries, referral flowchart, 8 core models, 12 situation guides (what to say, what to avoid, questions, when to refer), 6 case studies and a session companion |
| `Gospel-and-Soul-Health-Learner-Workbook.pdf` | 142 | Self-study: a two-page spread per session (summary, visual map, concepts, missing words, reflection lines, practice tracker, quiz, self-rating), the New creation study, glossary and answers |
| `Gospel-and-Soul-Health-Evaluation-Pack.pdf` | 35 | Pre- and post-course self-assessment with a radar profile, five knowledge checks, chapter rubrics, practice log, feedback forms, a presenter observation rubric, answer keys and a certificate |

Rebuild them with `npm install` (once), then `npm run pdf`. Add `--palette=vine` (or olive, river, ember, iris, stone) to `node tools/build_pdfs.js` for another colour scheme. PDFs are set in Nunito Sans because Avenir Next is licensed and can't be embedded. The extra teaching content lives in `data/guide/`.

## Project layout

```
data/sessions/session-NN.json   structured notes per session (summary, key points, terms,
                                diagram spec, case study, practices, reflection, quiz)
data/extras.json                framework, big ideas, pathway, extended case studies, toolkit
data/study-newcreation.json     the New creation in-depth study
src/styles.css                  design tokens + palettes (all colours derive from two hues)
src/diagram.js                  shared diagram engine and study visuals (app and PDFs)
src/app.js                      router, views, radial mind map, quiz
data/guide/                     presenter, helper, learner and evaluation content for the workbooks
print/                          print stylesheet and edition builder
tools/build_pdfs.js             renders workbooks/*.pdf with headless Chromium
tools/check_app.js              smoke test for the app
src/template.html               page shell
build.py                        bundles everything into index.html
```

Rebuild after editing any data or source file:

```sh
python3 build.py
```

### Diagram spec

Every diagram, whether in a session, a case study or the toolkit, uses the same small spec,
rendered as responsive SVG:

```json
{ "type": "flow | cycle | contrast | hierarchy | layers",
  "title": "...", "centre": "optional label for cycles",
  "leftTitle": "contrast only", "rightTitle": "contrast only",
  "nodes": [{ "id": "a", "label": "short", "detail": "one sentence", "side": "left|right" }],
  "edges": [{ "from": "a", "to": "b", "label": "optional" }] }
```

## About the content

The session notes were distilled from the auto-generated YouTube transcripts. They summarise
the speaker's teaching in his own framework, and quotes are lightly cleaned of caption errors.
Case studies and practices apply that teaching. All people in them are composites. This is a
study aid, not therapy or medical advice.
