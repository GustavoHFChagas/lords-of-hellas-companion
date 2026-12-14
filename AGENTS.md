# AGENTS.md — Lords of Hellas Companion PWA

Este documento orienta agentes de código trabalhando neste repositório.

## Stack & Comandos Oficiais (executar em `app/`)
- **Stack:** Vite 6 + React 19 + TypeScript (`strict`) + Tailwind CSS v4 + `vite-plugin-pwa` (Workbox) + Zod + IndexedDB (`idb`) + Vitest + ESLint (`eslint-plugin-boundaries`).
- **Comandos obrigatórios antes de qualquer PR:**
  - `npm run lint`
  - `npm run typecheck`
  - `npm run test`
  - `npm run build`

## Arquitetura Diplomática (6 Camadas)
1. `app/src/models/`: Tipos imutáveis de domínio. Não importa nenhuma outra camada.
2. `app/src/logic/`: 100% funções puras e determinísticas. Só importa `models/` e `logic/`. **Proibido** React, DOM, `localStorage`, `IndexedDB`, `Math.random()`, `Date.now()`. Toda aleatoriedade usa `RngPort` injetado.
3. `app/src/wire/`: Schemas Zod de serialização externa. Só importa `zod` e `wire/`.
4. `app/src/adapters/`: Tradução pura `wire ↔ models` e `models → ViewModels`.
5. `app/src/controllers/`: Única camada que coordena `logic/`, `adapters/` e portas outbound (`diplomat/*_out.ts`). Nunca importa `diplomat/ui_in/`.
6. `app/src/diplomat/`: Toda borda impura (`ui_in/`, `storage_out.ts`, `rng_out.ts`, `wakelock_out.ts`). Componentes React em `ui_in/` nunca implementam regras de jogo.

## Idioma & Nomenclatura
- Interface e textos explicativos em **PT-BR**.
- Termos canônicos de jogo preservados em inglês (*Hoplites, Glory, Priest, Monument, Blessing, Quest, Artifact, Combat Card, Casualty Symbol, King of Kings, Underworld Gate, Land, Region, Shrine, Temple*).

## Higiene Git & Copyright
- **NUNCA** commitar arquivos PDF, DOCX ou fotos oficiais em `Oficial/`, `BG/`, `Leonidas/` (já bloqueados no `.gitignore`).
- Após o bootstrap inicial na `main`, todo desenvolvimento ocorre em branches semânticas (`feat/`, `fix/`, `chore/`, `refactor/`) com Conventional Commits e Pull Request validado.
