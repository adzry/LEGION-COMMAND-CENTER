@echo off
REM LEGION VCC — Dev launcher
REM Loads .env.local for local KG URL config

if not exist .env.local (
  echo [WARN] .env.local not found. Copy .env.local.example to .env.local and set KG_URL.
)

npm install
npm run dev
