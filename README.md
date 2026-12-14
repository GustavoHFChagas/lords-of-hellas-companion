# Lords of Hellas — Companion PWA

Aplicativo companion **offline-first (PWA)** para **Lords of Hellas** (desktop Linux Chrome + instalável no Android), construído em **Arquitetura Diplomática estrita** (`models → logic → wire → adapters → controllers → diplomat`).

- **App ao vivo (GitHub Pages):** https://gustavohfchagas.github.io/lords-of-hellas-companion/

## Modos Planejados

1. **Competitivo + Player Aid Completo** — Setup 2–6p (Base + Dark Ages, Kronos, Troy/City of Steel, Apollo, Atlas), mapa SVG interativo das 26 regiões, tracker de Monumentos/Bênçãos/Quests/Monstros, calculadora de Batalha & Caçada, Multi FAQ e Teaching Mode.
2. **Competitivo — Unofficial Patch 3.2 (`@STEELHE4RT`)** — Toggle `Oficial ↔ UP 3.2` com diff visual por regra/entidade, decks digitais de UP Events/Quests, mercado face-up e Active Mode dos 7 Deuses.
3. **Solo Oficial & Campanha (*Persian Invasion*)** — Prólogo, 2 Atos, 48 Scripts, Xerxes' Board, *Population Attitude*, *Act I Aftermath*, *Failed Quests* e Solo FAQ.
4. **Solo / Co-op Custom (*Kronos A.I. Extinction* & *Automa 1.1*)** — Automação das fases/matrizes do Kronos e do motor de *Planning Scores* do Automa 1.1.
5. **AGÔN: A Guerra dos Arcontes (Novo Modo Solo)** — Modo solo original de 3–4 facções disputando todas as 4 condições de vitória (incluindo *King of Kings*), conectado via `SoloModePlugin`.

## Desenvolvimento Local

```bash
cd app
npm install
npm run dev        # Servidor Vite local
npm run lint       # ESLint + eslint-plugin-boundaries (6 camadas)
npm run typecheck  # TypeScript strict
npm run test       # Testes unitários determinísticos (Vitest)
npm run build      # Build de produção + Service Worker PWA
```

## Arquitetura Diplomática

As fronteiras em `app/src/` são validadas automaticamente em tempo de lint (`eslint-plugin-boundaries`):

- `models/` — Entidades e tipos imutáveis (zero dependências externas).
- `logic/` — 100% funções puras determinísticas (zero React, I/O, `Math.random` ou `Date.now`).
- `wire/` — Contratos serializáveis externos validados com Zod.
- `adapters/` — Tradutores puros `Wire ↔ Models` e `Models → ViewModels`.
- `controllers/` — Orquestração entre `logic/`, `adapters/` e `diplomat/` outbound.
- `diplomat/` — Fronteiras impuras (`ui_in/`, `storage_out.ts`, `rng_out.ts`, `wakelock_out.ts`).
