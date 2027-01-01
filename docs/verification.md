# Verification against the articles

Checked on 2026-12-31 against the text and the diagram descriptions (alt text) of the four Azure Architecture Center articles, and on 2027-01-01 against the diagram images. The section "Diagram images" lists what the images added.

## Greenfield lakehouse

| Article section | Components |
|---|---|
| Step 1, data ingestion via Data Factory | Pipelines, Dataflow Gen2 |
| Step 2, data transformation | Notebooks & Spark, Dataflow Gen2, Lakehouse (bronze, silver, gold) |
| Hot path introduction, step 3 | Real-Time hub, Eventstream, Lakehouse as optional destination, Kafka as example source |
| Step 4, real-time analytics | Eventhouse, KQL queryset, Real-Time Dashboard, Activator with Teams, email, and Power Automate |
| Step 5, data serving | SQL analytics endpoint, Excel, notebooks, semantic model, Direct Lake, Power BI, custom APIs, Power Automate, Event Hubs as a way to consume a stream |
| Components | Data Science, Data Warehouse, Copilot |
| Alternatives | Azure Databricks, Azure Machine Learning |
| Considerations | Microsoft Entra ID, private links, Capacity Metrics app |
| Diagram description | Microsoft Purview, dotted arrow from eventstream to bronze |

| Path | Evidence |
|---|---|
| Cold path | Steps 1, 2, and 5. Diagram: notebooks and dataflows connect bronze to silver and silver to gold |
| Hot path | Steps 3, 4, and 5. Activator responds to data in the eventstream, dashboards read the eventhouse |
| Data science | Step 5, Spark notebooks |
| Custom APIs and apps | Step 5, custom APIs |

## Analytics end-to-end

| Article section | Components |
|---|---|
| Lakehouse, Warehouse, Eventhouse, SQL database | The four stores and the medallion layers |
| Azure databases, external data sources, and relational databases | Mirroring, pipelines, copy job, Dataflow Gen2, SQL analytics endpoint, notebooks, Data Science, semantic model, Direct Lake, Power BI, Activator, external data sharing, GraphQL, model endpoints, data agent, Copilot |
| Cloud-based data platform for Dataverse | Link to Fabric, shortcuts, lakehouse, SQL endpoint, notebooks |
| Semistructured and unstructured data sources | Files, shortcuts to ADLS, Amazon S3, and Google Cloud Storage |
| Streaming | Eventstream, Event Hubs, eventhouse, KQL queryset, Real-Time Dashboard, Activator |
| Components | Purview, Foundry, Azure Machine Learning, Cost Management, Key Vault (including gateway credentials), Azure Policy, Entra ID, Azure DevOps and GitHub, workspace monitoring |
| Potential use cases | Copilot Studio and Foundry as consumers of data agents |
| Recommendations | Purview Unified Catalog and Data Map, OneLake catalog, Azure Monitor |
| Considerations | Infrastructure as code, deployment pipelines, Capacity Metrics app |
| Platform services | The two security notes. The article has no Security section, so this project assigned them to that pillar |
| Diagram description | On-premises sources, Azure Databricks and Snowflake as databases |

| Path | Evidence |
|---|---|
| Databases to reports | Relational section, ingest to serve. Copy jobs stage data in a lakehouse or warehouse, mirroring brings its own SQL endpoint. Direct Lake from the serve section. The gateway for mirroring comes from the mirroring documentation, not from the article |
| Dataverse without ETL | Dataverse section |
| Files to medallion | Semistructured section |
| Streaming analytics | Streaming section. Dashboard tiles run on KQL, Activator is added to a tile |
| Train and serve models | Process and serve in the relational and semistructured sections. Predictions reach Power BI through a semantic model |
| Share and build apps | External data sharing and GraphQL in the serve sections |
| Ask your data | Data agent in the serve sections and the potential use cases |

## Data warehousing and analytics

| Article section | Components |
|---|---|
| Data flow, step 1 | Copy job, pipelines, Dataflow Gen2, COPY INTO and OPENROWSET, mirroring, shortcuts, on-premises data gateway |
| Data flow, steps 2 to 4 | Warehouse with stored procedures, SQL analytics endpoint, semantic model, Direct Lake, Power BI |
| Data flow, step 5 | Purview, OneLake catalog |
| Components | Open mirroring, lakehouse for shortcuts, Copilot, Entra ID, Azure Policy |
| Data sources | Azure SQL Database, ADLS and Blob Storage, Dynamics 365 |
| Alternatives | Lakehouse with notebooks, Azure Data Factory, Azure Databricks, Real-Time Intelligence (eventstream, eventhouse) |
| Diagram description | Key Vault, domains, lineage, endorsement, Azure DevOps and GitHub |
| Considerations | Capacity Metrics app |

| Path | Evidence |
|---|---|
| Load and transform in SQL | Data flow, steps 1 to 4 |
| Join mirrored data | Components: mirroring and SQL analytics endpoint (cross-database queries) |
| Query data in place | Components: OneLake shortcuts |
| Govern and discover | Data flow, step 5, and the diagram description: Purview extends the OneLake catalog |

## Enterprise BI

| Article section | Components |
|---|---|
| Diagram description | Event Hubs, IoT Hub, pipelines, eventstreams, mirroring, copy jobs, lakehouse, warehouse, eventhouse, KQL querysets, notebooks, Dataflow Gen2, Foundry, Azure Machine Learning, Power BI, data agents, shortcuts, and the outputs business users, applications, and shared datasets |
| Data pipeline | Watermark pattern, copy into the warehouse, connections and gateways |
| Power BI with Fabric capacities | Semantic model, Import, DirectQuery, composite, Direct Lake, materialized lake views |
| Cost Optimization | SQL endpoint for ad-hoc queries |
| Security | Entra ID, OneLake security, Purview |
| Operational Excellence | Azure DevOps and GitHub Actions, workspace monitoring, Capacity Metrics app |

| Path | Evidence |
|---|---|
| Incremental load with watermarks | Metadata-driven ingestion framework. This sample uses DirectQuery |
| Replicate SQL Server | Ingestion and data storage. The article names mirrored databases in OneLake, but no arrow from there to a warehouse |
| Real-time CDC | Ingestion and data storage, eventstreams. The article names a SQL Server on a virtual machine. Event Hubs and IoT Hub from the diagram description. The diagram shows the relational source, the eventstream, and both destinations (eventhouse, and lakehouse or warehouse) |
| Transform for BI | Transform the data. Dataflows write to the warehouse. The diagram pairs Spark notebooks with lakehouse workloads, and SQL scripts and dataflows with the T-SQL warehouse |
| Share datasets | Serve phase in the diagram description |
| Enrich with ML models | Enrich phase in the diagram description. The diagram draws two-way arrows between Process and Enrich and between the store and Enrich. The notebook stands for the Process phase |
| Data agents for business users | Serve phase in the diagram description |

## Diagram images

| Architecture | Added from the image | Left out or different in the map |
|---|---|---|
| Greenfield lakehouse | Arrow from eventhouse to Activator | Nothing |
| Analytics end-to-end | IoT Hub and Kafka as stream sources, Cosmos DB and PostgreSQL as databases, Blob Storage, semantic model and SQL database as data agent sources | Amazon Kinesis, Google Cloud Pub/Sub, and Azure Data Explorer are named in the source text only. No arrow from eventhouse to GraphQL, because the product does not support it |
| Data warehousing and analytics | Cosmos DB, PostgreSQL, and Databricks as mirroring sources, Dataverse shortcut, workspace monitoring, Cost Management | Kafka is not shown as a mirroring source, because it is not natively supported |
| Enterprise BI | Azure data services as a source, eventstream to lakehouse, two-way enrichment, external data sharing, data agent to Foundry, Cost Management, Key Vault, Azure Monitor, Azure Policy, Defender for Cloud | The vector store for AI applications is named in a note, because the article does not name a product. An eventstream does not write to a warehouse directly, so the map shows the lakehouse |

## Main path, chooser, and article notes

These parts are additions of this project, checked on 2026-12-31.

| Architecture | Main path | Reason |
|---|---|---|
| Greenfield lakehouse | Cold path | The article describes it first, and it covers the medallion layers |
| Analytics end-to-end | Databases to reports | First data source section in the article |
| Data warehousing and analytics | Load and transform in SQL | Covers steps 1 to 4 of the data flow |
| Enterprise BI | Incremental load with watermarks | The pipeline that the article's sample builds |

| Chooser option | Evidence |
|---|---|
| Greenfield lakehouse | Scenario details, recommended and not recommended scenarios. The two suggested alternatives are a reading of this project |
| Data warehousing and analytics | Data flow, scenario details, and Alternatives. The article suggests adding Real-Time Intelligence for streaming, the link to Analytics end-to-end is a reading of this project |
| Enterprise BI | Introduction, scenario details, and "When to use this architecture". The link to the greenfield lakehouse is a reading of this project |
| Analytics end-to-end | Scenario details and potential use cases |

| Article note | Evidence |
|---|---|
| Default semantic model | Microsoft Learn: Power BI semantic models in Microsoft Fabric |
| Direct Lake fallback | Microsoft Learn: How Direct Lake works, Integrate Direct Lake security |
| License | Microsoft Learn: Microsoft Fabric concepts and licenses |
| Data agent status | Microsoft Learn: Fabric data agent concepts |
| GraphQL on an eventhouse | Microsoft Learn: API for GraphQL, supported data sources |
| Kafka as a mirroring source | Microsoft Learn: Get started with mirroring, list of sources |
| Direction of the incremental load | Metadata-driven ingestion framework. The article says that the steps summarize the tutorial and that this architecture copies to the warehouse instead |
| Azure Policy | Data warehousing article, Components: Azure Policy applies only to the Fabric capacity |
| Default dataset for Dataverse | Microsoft Learn: Power BI semantic models in Microsoft Fabric. The Dataverse documentation still describes the default dataset. Not tested |
| Reason for DirectQuery | Contradiction within the article (storage modes) |
| Materialized views | Not described in the materialized lake views documentation. Not tested |

## Well-Architected guidance for Fabric

The [overview and the five pillar articles](https://learn.microsoft.com/azure/well-architected/microsoft-fabric/overview) were read in full on 2027-01-01 (last updated 2026-05-14) and compared with `app/waf.yaml`.

| Article | In the map |
|---|---|
| Overview | Design methodology with four steps, and five common challenges |
| Five pillar articles | One group of points per section, each linked to its section. Points about a component are in its Well-Architected tab |

Some "What to do" entries and links in the component tabs come from the product documentation instead. Each entry links to its source.

One difference between two Microsoft sources is listed under Article vs. today: the greenfield article recommends off-peak hours for noncritical jobs, the performance article says that smoothing makes this unnecessary.

## Phases and the Fabric pattern

The phases of the map follow the [architecture pattern in the Well-Architected guidance for Fabric](https://learn.microsoft.com/azure/well-architected/microsoft-fabric/overview#architecture-pattern) since 2027-01-01: ingest, then process, enrich, and store, then model, then serve, with OneLake below and Copilot above. All architectures use the same phases, so they can be compared. An article can name its phases differently.

The pattern has its own tab. Differences to its diagram:

| Point | Diagram | Map |
|---|---|---|
| Sources | One box with arrows to every ingestion option | Each source leads to one option it supports, as an example |
| Real-Time Dashboard, KQL queryset | Arrow from the DirectQuery semantic model | Arrow from the eventhouse, see Article vs. today |
| Lakehouse, notebook, semantic model, report | Shown twice | One tile each, the layers and notes explain the difference |
| Experiment, ML model | Two steps | One tile, Data Science & ML |
| Eventhouse to silver lakehouse | Linked by a shortcut | In a note |
| GitHub, Azure DevOps | Two icons | One tile, Git & deployment pipelines |
| Purview | Next to Fabric | Under Govern & secure |

## Design guide

`app/design.yaml` holds the build order, 12 decisions with trade-offs, 13 quality requirements, and 14 governance requirements. It is the same for every architecture. Checked on January 1, 2027.

- **From Microsoft:** the facts about products, such as limits, retention periods, and supported items. Every decision and every governance requirement links to its source.
- **From this project:** the selection of decisions and requirements, the build order, the evidence, and the example targets. The targets are invented and marked as examples in the app.
- **Tag "In this architecture":** set by the app from the scope of the open architecture, and only for the decisions on store and ingestion. For other decisions a shared component does not show which option the article chose.
- **Purview data governance:** Unified Catalog and Data Map are being retired, with maintenance mode through November 12, 2027 ([Microsoft Learn](https://learn.microsoft.com/purview/unified-catalog-data-quality)). Analytics end-to-end still names them, so they stay on that map with a note under "Article vs. today". The design guide recommends the OneLake catalog instead.

### Depth of decisions, governance, and components

Files: `app/deep.yaml`, `app/governance.yaml`, `app/limits.yaml`. Checked on January 1, 2027.

- **From Microsoft:** product limits, prices per unit, supported items, and retention periods. Each decision and each component list links to its page.
- **From this project:** the rules under "How to decide", rules of thumb, pitfalls, tests, responsibilities, steps, and the rhythm of checks. They are judgment, not rules from Microsoft. Nothing here was measured in a Fabric tenant.

### Worked example

The scenario and its numbers are invented. The calculation uses these facts:

- One capacity unit (CU) is two Spark vCores ([Spark billing](https://learn.microsoft.com/fabric/data-engineering/billing-capacity-management-for-spark)).
- Background work is spread over 24 hours, interactive work over 5 to 64 minutes ([throttling](https://learn.microsoft.com/fabric/enterprise/throttling)).
- A peak of about 70% is fine, at about 95% Microsoft advises a larger size ([capacity planning guide](https://learn.microsoft.com/fabric/enterprise/capacity-planning-enterprise-managed-self-service-solutions)).
- Readers need no Pro license from F64 on ([licenses](https://learn.microsoft.com/fabric/enterprise/licenses)).
- Capacity and storage prices come from the Azure Retail Prices API, read on January 1, 2027. The Pro price of 14 US dollars comes from a copy of the Power BI pricing page from October 27, 2026. Prices are entered by hand in `app/design.yaml`, so check them from time to time.
- The environment variants follow [Choose a Microsoft Fabric deployment pattern](https://learn.microsoft.com/azure/architecture/data-guide/technology-choices/fabric-deployment-patterns).
