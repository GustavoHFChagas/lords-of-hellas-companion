import { describe, expect, it } from 'vitest';
import { HELLAS_REGIONS, validateBoardGraphIntegrity } from '../../src/logic/data/boardGraph';
import { HERO_CATALOG } from '../../src/logic/data/heroes';
import { agonArchonsPlugin } from '../../src/logic/solo/frente3Slot';
import { REGISTERED_SOLO_PLUGINS } from '../../src/logic/solo/pluginRegistry';
import { parseSessionRecord, serializeSessionRecord } from '../../src/adapters/saveAdapter';
import { createSeededRng } from '../../src/diplomat/rng_out';

describe('Fase 0 — Integridade do Núcleo & Arquitetura Diplomática', () => {
  it('valida o grafo completo de 26 Regiões de Hellas com adjacências simétricas', () => {
    expect(HELLAS_REGIONS).toHaveLength(26);
    expect(validateBoardGraphIntegrity(HELLAS_REGIONS)).toEqual([]);
  });

  it('contém os 9 Heróis canônicos incluindo Leonidas com habilidade revisada', () => {
    expect(HERO_CATALOG).toHaveLength(9);
    const leonidas = HERO_CATALOG.find((h) => h.id === 'leonidas');
    expect(leonidas).toBeDefined();
    expect(leonidas?.specialAbility).toContain('per each Casualty Symbol');
    expect(leonidas?.startingBonus).toContain('2 Combat Cards');
  });

  it('valida o contrato do plugin solo AGÔN (slot da Frente 3) com RNG determinístico', () => {
    expect(REGISTERED_SOLO_PLUGINS.some((p) => p.id === 'agon-archons')).toBe(true);
    const rng = createSeededRng(42);
    const initial = agonArchonsPlugin.createInitialState({ difficulty: 'estrategos' }, rng);
    expect(initial.roundNumber).toBe(1);
    const afterA1 = agonArchonsPlugin.reduce(
      initial,
      { type: 'RUN_ARCHON_TURN', archonId: 'archon-1' },
      rng,
    );
    const afterA2 = agonArchonsPlugin.reduce(
      afterA1,
      { type: 'RUN_ARCHON_TURN', archonId: 'archon-2' },
      rng,
    );
    expect(afterA2.roundNumber).toBe(2);
    expect(agonArchonsPlugin.evaluateOutcome(afterA2).status).toBe('ongoing');
  });

  it('serializa e desserializa SaveEnvelopeV1 via Zod com segurança', () => {
    const record = {
      sessionId: 'match-001',
      modeId: 'competitive' as const,
      ruleset: 'official' as const,
      updatedAtIso: '2026-12-14T11:00:00.000Z',
      payload: { turn: 3 },
    };

    const wire = serializeSessionRecord(record);
    expect(wire.schemaVersion).toBe(1);
    const parsed = parseSessionRecord(wire);
    expect(parsed).toEqual(record);
  });
});
