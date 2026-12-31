# Fabric Reference Architecture Map

Interactive map of the four Microsoft Fabric reference architectures from the Azure Architecture Center. Pick an architecture, select a path, and follow the data from the source systems through OneLake to reports, agents, and alerts.

This is an unofficial community project. It has the same layout as [fabric-reference-architecture](https://github.com/ShpendKe/fabric-reference-architecture), but shows only Microsoft reference architectures, without industry examples.

| Architecture | Color | Article |
|---|---|---|
| Greenfield lakehouse | Green | [Greenfield lakehouse on Microsoft Fabric](https://learn.microsoft.com/azure/architecture/example-scenario/data/greenfield-lakehouse-fabric) |
| Analytics end-to-end | Blue | [Analytics end-to-end with Microsoft Fabric](https://learn.microsoft.com/azure/architecture/example-scenario/dataplate2e/data-platform-end-to-end) |
| Data warehousing & analytics | Violet | [Data warehousing and analytics in Microsoft Fabric](https://learn.microsoft.com/azure/architecture/example-scenario/data/data-warehouse) |
| Enterprise BI | Amber | [Use Microsoft Fabric to design an enterprise BI solution](https://learn.microsoft.com/azure/architecture/example-scenario/analytics/enterprise-bi-microsoft-fabric) |

## What the map shows

- **Only components from the articles.** A component is on the map when at least one of the four articles names it. Components the selected article does not name are dimmed. Four operations topics (infrastructure as code, Git and deployment pipelines, workspace monitoring, capacity metrics) show as recommended with a dashed border instead.
- **Only connections from the articles.** Every arrow is listed one by one in the YAML. A double-headed arrow means that a tool reads from the store and writes back.
- **Alternatives** from an article are in scope, and their details say "Alternative".
- **Teams & personas, the quality lens, and the component explanations** are additions of this project. They are not part of the articles.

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

## URL parameters

| Parameter | Values | Default |
|---|---|---|
| `ref` | `greenfield-lakehouse`, `analytics-end-to-end`, `data-warehouse`, `enterprise-bi` | First entry |
| `view` | `simple`, `detailed` | `detailed` |
| `uc` | A path or team `id` | none |
| `q` | Quality lens pillars, comma-separated: `rel`, `sec`, `cost`, `ops`, `perf`, or `none` | all |
| `theme` | `light`, `dark` | system setting |

## Add a reference architecture

1. Copy a file in `app/architectures/`, change the `id`, and fill in `source`, `scope`, `sources`, `use_cases`, `notes`, and `waf`.
2. Give every path `stages` (the steps in the bar under the header) and `links` (the arrows, `a > b` or `a <> b`).
3. Add it to `app/architectures/manifest.json` with a `tone` (`green`, `blue`, `violet`, or `amber`). A new tone needs colors in `app/styles.css`.
4. Record the evidence in `docs/verification.md`.

## Disclaimer

Not affiliated with Microsoft. Microsoft, Microsoft Fabric, Power BI, and other product names are trademarks of their owners.
