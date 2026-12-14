---
description: Lei da Arquitetura Diplomática em 6 camadas para o Lords of Hellas Companion.
alwaysApply: true
---

# Arquitetura Diplomática (Enforced via `eslint-plugin-boundaries`)

1. **`models/`**: Apenas interfaces, tipos algébricos e constantes puras. Zero dependências de runtime.
2. **`logic/`**: Núcleo funcional 100% puro. Toda regra de negócio, motor de turno, combate, caçada, vitória, diff UP 3.2 e plugin solo vive aqui com testes unitários determinísticos em `app/tests/unit/`.
3. **`wire/`**: Contratos Zod versionados (`schemaVersion`) para IndexedDB e Export/Import JSON.
4. **`adapters/`**: Funções puras de conversão `Wire ↔ Models` e projeção `Models → ViewModels`.
5. **`controllers/`**: Orquestra efeitos colaterais (IndexedDB, RNG, Wake Lock) com funções puras de `logic/`.
6. **`diplomat/`**: Borda impura (`ui_in/` em React, `storage_out.ts`, `rng_out.ts`, `wakelock_out.ts`). Nunca colocar regra de negócio em componentes React.
