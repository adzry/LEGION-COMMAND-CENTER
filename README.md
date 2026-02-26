# LEGION Visual Command Center (VCC)

> Cybersecurity intelligence dashboard for the LEGION Knowledge Graph platform.

[![Mission](https://img.shields.io/badge/Mission-VCC--DEPLOY--001-00ccff?style=flat-square&labelColor=0d1117)]()
[![Stack](https://img.shields.io/badge/Stack-Next.js_14_+_Tailwind_+_D3-00ff88?style=flat-square&labelColor=0d1117)]()
[![KG](https://img.shields.io/badge/KG_API-localhost:8100-ffd60a?style=flat-square&labelColor=0d1117)]()

## Overview

The VCC is a real-time dashboard that connects to the LEGION Knowledge Graph API (`:8100`) and visualizes:

- **46+ KG nodes** across 12 node types
- Domain intelligence, vulnerability findings, identity profiles
- Force-directed knowledge graph visualization
- Mission tracking and timeline

## Pages

| Route | Description |
|-------|-------------|
| `/` | Dashboard — stat cards, node distribution, system health, recent activity |
| `/intel` | Intel View — domains table, vulnerabilities table, identities table |
| `/map` | Knowledge Map — D3 force-directed graph with node filtering |
| `/missions` | Missions — expandable mission cards with status indicators |

## Quick Start

```bash
# 1. Clone
git clone https://github.com/adzry/LEGION-COMMAND-CENTER
cd LEGION-COMMAND-CENTER

# 2. Configure
cp .env.local.example .env.local
# Edit KG_URL if your KG API is not on localhost:8100

# 3. Run
npm install
npm run dev
# → http://localhost:3000
```

Or use the included batch launcher:
```bat
run-dev.bat
```

## Environment

```env
# .env.local
KG_URL=http://localhost:8100           # Server-side proxy target
NEXT_PUBLIC_KG_URL=http://localhost:8100  # Client-side direct URL
```

## KG API Endpoints Used

| Endpoint | Purpose |
|----------|---------|
| `GET /health` | System status (Neo4j, Redis, version) |
| `GET /nodes?limit=500` | All KG nodes |
| `GET /nodes?type=X&limit=100` | Filtered by node type |

All KG calls are proxied via `/api/kg/[...path]` to avoid CORS issues.

## Node Type Color Map

| Type | Color |
|------|-------|
| `domain_node` | ![#3b82f6](https://via.placeholder.com/10/3b82f6/000000?text=+) Blue |
| `vulnerability_node` | ![#ef4444](https://via.placeholder.com/10/ef4444/000000?text=+) Red |
| `identity_node` | ![#8b5cf6](https://via.placeholder.com/10/8b5cf6/000000?text=+) Purple |
| `analysis_report` | ![#f59e0b](https://via.placeholder.com/10/f59e0b/000000?text=+) Amber |
| `mission_record` | ![#6366f1](https://via.placeholder.com/10/6366f1/000000?text=+) Indigo |
| `scan_event` | ![#06b6d4](https://via.placeholder.com/10/06b6d4/000000?text=+) Cyan |

## Architecture

```
Browser → Next.js App
           ├── /api/kg/[...path]  (server proxy → KG API :8100)
           ├── /                  (Dashboard)
           ├── /intel             (Intel View)
           ├── /map               (D3 Knowledge Map)
           └── /missions          (Mission Tracker)
                    ↓
              KG API :8100
                    ↓
              Neo4j :7687
```

---

Built by **LEGION COMMAND** · Mission `VCC-DEPLOY-001`
