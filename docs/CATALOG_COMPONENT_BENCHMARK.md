# Component marketplace benchmark

Observed from official product documentation on 2026-11-29. This is a workflow comparison, not a code or visual-style source. No reference implementation or brand asset is copied.

| Marketplace                                                            | Discovery                                                                              | Preview and interaction                                                                                     | Props, dependencies, source                                                                                                    | Copy or install                                                                                                                        | License and tier                                                                                                    |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| [shadcn registry](https://ui.shadcn.com/docs/registry/getting-started) | Registry directory, CLI list/search/view, or a named registry                          | Component documentation pages provide examples; the registry protocol itself serves item metadata and files | Registry item metadata declares file paths/types and dependencies; source is copied into the consumer project                  | `shadcn add` from a registry URL or namespace                                                                                          | The registry item owner supplies its licensing terms; the public registry protocol does not define membership tiers |
| [Aceternity UI](https://ui.aceternity.com/installation)                | Component and block catalog; MCP search is an additional agent path                    | Component pages show the component and its source                                                           | Installation docs state React 19 and Tailwind v4 requirements; source pages expose component code                              | shadcn CLI, MCP, or manual copy; Pro content requires a key                                                                            | Free components install without an account key; Pro blocks/pages use an API key and paid access                     |
| [21st](https://21st.dev/mcp)                                           | Free catalog browsing plus MCP/CLI search                                              | Catalog entries pair prompts with component/code retrieval                                                  | `get_component` returns source; MCP also offers prompt-oriented generation                                                     | Copy/install quotas vary by plan; agent workflow uses MCP/CLI                                                                          | Free browsing is distinct from paid code retrieval and Builder plans                                                |
| [React Bits](https://pro.reactbits.dev/docs/installation)              | Categorized documentation and registry names                                           | Component documentation offers previews and manual source access                                            | Components have Tailwind and CSS variants; docs list install requirements                                                      | CLI, MCP, or manual copy                                                                                                               | Component variants are available across plans; Pro blocks, application UI, and agent-kit files require paid access  |
| **Luva, this issue slice**                                             | Catalog search matches names, summaries, and tags; category navigation filters results | Shared popup runs Image Accordion, Stone Skip, and Stacked Bars; controls stay beside the preview           | Props and requirements are documented in the popup; immutable Free source is versioned in Git and served from the API registry | The live source panel copies individual files; a clean React consumer fixture compiles the three releases. No CLI installer exists yet | All three are Free under the product-wide MIT rule. Payment and Pro entitlement remain outside this issue           |

## Current business boundary

Catalog metadata points to a versioned release; PostgreSQL stores only the component row, release version, relative file paths, and SHA-256 digests. Source bytes stay in Git. The development registration commands accept local PostgreSQL only. They are not production seeders.

The source panel is the existing install/copy path verified by this slice. A command such as `npx luva-ui add <slug>` is a future product direction, not a delivered feature. Pro membership, payment, and authorization during installation remain in the open membership decisions (#203 and #205).

## Source and consumer flow

The project has no Mermaid image-render pipeline, so the diagram source is kept as `.mmd` and repeated inline for GitHub rendering.

```mermaid
flowchart LR
    classDef owner fill:#f0f9ff,stroke:#0284c7,stroke-width:2px,color:#0f172a;
    classDef web fill:#eef2ff,stroke:#6366f1,stroke-width:2px,color:#0f172a;
    classDef api fill:#ecfdf5,stroke:#10b981,stroke-width:2px,color:#0f172a;
    classDef db fill:#fffbeb,stroke:#f59e0b,stroke-width:2px,color:#0f172a;
    classDef ext fill:#faf5ff,stroke:#a855f7,stroke-width:2px,color:#0f172a;

    subgraph Release ["Release preparation"]
        G["Git release files<br/>slug/version"]:::owner --> R["Local registration<br/>validates files + hashes"]:::api
    end
    subgraph Marketplace ["Catalog and popup"]
        C["Catalog card"]:::web --> P["Shared popup<br/>preview + props"]:::web
        P --> S["Live source panel"]:::web
    end
    subgraph Delivery ["API and verification"]
        A["GET /registry/:slug<br/>Free + latest version"]:::api
        F["Verify ledger paths<br/>and SHA-256"]:::api
        X["Copy release files"]:::web
        U["Clean React consumer<br/>compile fixture"]:::ext
    end
    R --> D[("Catalog metadata<br/>release + file ledger")]:::db
    S --> A
    A --> D
    A --> F
    G --> F
    F --> S
    S --> X
    X --> U
```

The source of truth for the raw diagram is [`docs/assets/catalog-source-flow.mmd`](assets/catalog-source-flow.mmd).

## Official references

- [shadcn registry: getting started](https://ui.shadcn.com/docs/registry/getting-started)
- [Aceternity UI: installation](https://ui.aceternity.com/installation)
- [21st MCP](https://21st.dev/mcp) and [plans](https://21st.dev/plans)
- [React Bits Pro: installation](https://pro.reactbits.dev/docs/installation)
