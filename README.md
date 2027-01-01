# Fabric Reference Architecture Map

Interactive map of the Microsoft Fabric architecture pattern from the Well-Architected guidance and the four Fabric reference architectures from the Azure Architecture Center. Pick an architecture, select a path, and follow the data from the source systems through OneLake to reports, agents, and alerts.

This is an unofficial community project. It shows only architectures published by Microsoft, without industry examples.

| Architecture | Color | Article |
|---|---|---|
| Fabric pattern | Teal | [Microsoft Fabric workloads, architecture pattern](https://learn.microsoft.com/azure/well-architected/microsoft-fabric/overview#architecture-pattern) |
| Greenfield lakehouse | Green | [Greenfield lakehouse on Microsoft Fabric](https://learn.microsoft.com/azure/architecture/example-scenario/data/greenfield-lakehouse-fabric) |
| Analytics end-to-end | Blue | [Analytics end-to-end with Microsoft Fabric](https://learn.microsoft.com/azure/architecture/example-scenario/dataplate2e/data-platform-end-to-end) |
| Data warehousing & analytics | Violet | [Data warehousing and analytics in Microsoft Fabric](https://learn.microsoft.com/azure/architecture/example-scenario/data/data-warehouse) |
| Enterprise BI | Amber | [Use Microsoft Fabric to design an enterprise BI solution](https://learn.microsoft.com/azure/architecture/example-scenario/analytics/enterprise-bi-microsoft-fabric) |

## How to read it

Each architecture has four views: **Map**, **Well-Architected**, **Design guide**, and **Article vs. today**.

1. **Start with the main path.** The map opens on one data flow with numbered steps and shows only what this path uses. Select another data flow, an AI agent, or **Whole architecture**. **All of Fabric** adds the other components, dimmed. The articles do not rank their paths, so the choice of the main path is a decision of this project.
2. **Well-Architected** lists what the article says about each of the five pillars, and which pillars it does not cover. It opens with the design methodology from the Fabric guidance. General Fabric guidance is kept apart from the article. **Show on the map** marks the components that support a pillar.
3. **Design guide** helps you plan your own platform: a build order, 12 decisions with rules, a detailed comparison, pitfalls, and tests, 13 quality requirements, and 14 governance requirements with steps, a check, and where Fabric stops. Each list can be copied as a Markdown table. **Example** turns requirements into a capacity size, a monthly cost, and an environment layout, with numbers you can change.
4. **Article vs. today** shows where an article is outdated, contradicts itself, is easy to misread, or could not be confirmed in the current Microsoft documentation (checked on December 31, 2026, and January 1, 2027). An exclamation mark on a component points to such a note.
5. **Walk me through** explains the selected path step by step, with a drawing of what comes before and after each step.
6. **Select a component** for its details in four tabs: overview, how it works, Well-Architected, and facts and tips.
7. **Which one fits?** helps you choose an architecture. The reasons come from the scenario, use case, and alternatives sections of the articles. Some pointers to another architecture are suggestions of this project.
8. **Try it yourself** opens six small interactive examples, such as copy vs. shortcut vs. mirroring, or how Power BI reads data. They are simplified and use made-up data.

On a phone, the map becomes one column without arrows. A selected path shows only its own components with their step numbers.

## What the map shows

- **The phases of the Fabric pattern.** Ingest, then process, enrich, and store, then model, then serve. OneLake lies below and Copilot above. All architectures use these phases, even when an article names its own differently.
- **Only components from the articles.** A component is on the map when at least one of the articles names it. Components the selected article does not name are hidden, or dimmed under **All of Fabric**. Four operations topics (infrastructure as code, Git and deployment pipelines, workspace monitoring, capacity metrics) show as recommended by this project, with a dashed border, instead.
- **Only connections from the articles.** Every arrow is listed one by one in the YAML. Where an article names two components but not the connection, the arrow is an assumption and marked as one in the verification document. A double-headed arrow means that a tool reads from the store and writes back.
- **Alternatives** from an article are in scope, have a dotted border, and their details say "Alternative" or "Optional".
- **The design guide** is an addition of this project, with facts from the linked Microsoft pages. Its example targets are invented. Edit it in `app/design.yaml`, `app/deep.yaml` (depth of the decisions), and `app/governance.yaml` (steps and checks). Numbers and typical mistakes per component are in `app/limits.yaml`.
- **The role filter, the general Well-Architected guidance for Fabric, the component explanations, the drawings, and the interactive examples** are additions of this project. They are not part of the articles.

[docs/verification.md](docs/verification.md) lists where each component and path appears in its article.

## Run locally

The page loads YAML with `fetch`, so it needs an HTTP server:

```bash
python3 -m http.server 3310 --directory app
```

Then open <http://localhost:3310>.

## Validate content

```bash
pip install pyyaml==6.0.3
python3 scripts/validate_yaml.py
```

The deploy workflow runs the same check. It rejects unknown ids, duplicate keys, text cut off by an unquoted comma, components in a path without an arrow, and arrows that go backward or that a source does not list. It cannot tell whether an arrow matches the article. That is a manual review, recorded in `docs/verification.md`.

Drawings live in `app/visuals.yaml`. Each one needs as many steps as the `how` list of the component in `details.yaml`, which the check enforces. The logic of the interactive examples is in `app/visuals.js`.

## URL parameters

| Parameter | Values | Default |
|---|---|---|
| `ref` | `greenfield-lakehouse`, `analytics-end-to-end`, `data-warehouse`, `enterprise-bi` | First entry |
| `tab` | `map`, `waf`, `notes` | `map` |
| `view` | `simple` (only what is used), `detailed` (all of Fabric) | `simple` |
| `uc` | A path or team `id`, or `none` for the whole architecture | Main path |
| `q` | Pillar marked on the map: `rel`, `sec`, `cost`, `ops`, or `perf` | none |
| `theme` | `light`, `dark` | system setting |

## Add a reference architecture

1. Copy a file in `app/architectures/`, change the `id`, and fill in `source`, `scope`, `sources`, `use_cases`, `notes`, and `waf`.
2. Give every path `stages` (the steps in the bar under the header) and `links` (the arrows, `a > b` or `a <> b`).
3. Set `main` (the path that opens first and one label per stage) and, if needed, `updates` (article vs. today, with a Microsoft Learn link).
4. Add it to `app/architectures/manifest.json` with a `tone` (`green`, `blue`, `violet`, or `amber`). A new tone needs colors in `app/styles.css`.
5. Add an option to `app/chooser.yaml`.
6. Record the evidence in `docs/verification.md`.

## Disclaimer

Not affiliated with Microsoft. Microsoft, Microsoft Fabric, Power BI, and other product names are trademarks of their owners.
