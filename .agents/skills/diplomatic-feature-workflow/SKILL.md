---
name: diplomatic-feature-workflow
description: Fluxo padrão de fatia vertical (TDD + Arquitetura Diplomática) para novas funcionalidades no Lords of Hellas Companion.
---

# Diplomatic Feature Workflow

Ao implementar qualquer nova feature:
1. Crie uma branch semântica a partir da `main` atualizada (`feat/...`, `fix/...`, `chore/...`).
2. Modele os tipos imutáveis em `app/src/models/`.
3. Implemente a regra 100% pura em `app/src/logic/` e escreva testes determinísticos em `app/tests/unit/` usando RNG seedado (`createSeededRng`).
4. Atualize schemas em `app/src/wire/` e tradutores em `app/src/adapters/` se houver impacto em persistência ou ViewModels.
5. Conecte via `app/src/controllers/` e exponha na UI em `app/src/diplomat/ui_in/` (alvos de toque >= 48px, layout mobile + desktop).
6. Antes de commitar/abrir PR, execute em `app/`:
   - `npm run lint`
   - `npm run typecheck`
   - `npm run test`
   - `npm run build`
