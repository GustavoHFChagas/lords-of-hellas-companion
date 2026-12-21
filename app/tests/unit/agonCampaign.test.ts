import { describe, expect, it } from 'vitest';
import {
  AGON_CAMPAIGN_DECREES,
  AGON_CAMPAIGN_RELICS,
  AGON_NEMESIS_TRAITS,
  applyCampaignScarsToAgonState,
  buildAgonSetupForCurrentAct,
  createInitialAgonCampaign,
  evaluateAgonCampaignScore,
  getEffectiveActDifficulty,
  reduceAgonCampaign,
} from '../../src/logic/solo/frente3Slot/campaignEngine';
import { createInitialAgonState } from '../../src/logic/solo/frente3Slot';
import { createSeededRng } from '../../src/diplomat/rng_out';

describe('AGÔN — Modo Campanha (Crônicas dos Arcontes)', () => {
  it('cria Crônicas de 3 e 5 Atos com catálogos completos e sem repetir o Herói do jogador nos Arcontes', () => {
    expect(AGON_CAMPAIGN_RELICS).toHaveLength(8);
    expect(AGON_NEMESIS_TRAITS).toHaveLength(6);
    expect(AGON_CAMPAIGN_DECREES).toHaveLength(5);

    const rng = createSeededRng(901);
    const shortCamp = createInitialAgonCampaign(
      {
        playerHeroId: 'leonidas',
        length: 3,
        baseDifficulty: 'estrategos',
        ruleset: 'official',
        archonsPerAct: 2,
        useAtlantisMap: false,
        useTroyMap: false,
      },
      rng,
    );

    expect(shortCamp.currentAct).toBe(1);
    expect(shortCamp.completed).toBe(false);
    expect(shortCamp.nemesisRoster).toHaveLength(2);
    expect(shortCamp.nemesisRoster.some((a) => a.heroId === 'leonidas')).toBe(false);
    expect(getEffectiveActDifficulty(shortCamp)).toBe('estrategos');
  });

  it('progride uma Crônica de 3 Atos com Relíquias, Ascensão Nemesis, Cicatrizes no Mapa Real e Glória Final', () => {
    const rng = createSeededRng(902);
    let camp = createInitialAgonCampaign(
      {
        playerHeroId: 'achilles',
        length: 3,
        baseDifficulty: 'estrategos',
        ruleset: 'official',
        archonsPerAct: 2,
        useAtlantisMap: false,
        useTroyMap: false,
      },
      rng,
    );

    // Ato 1: Vitória do Jogador por Lands em Laconia -> gera 3 escolhas de Relíquia + Cicatriz golden-bastion
    camp = reduceAgonCampaign(
      camp,
      {
        type: 'RECORD_ACT_RESULT',
        winner: 'player',
        winningArchonId: null,
        victoryMethod: 'lands',
        roundsPlayed: 6,
        scarRegionId: 'laconia',
      },
      rng,
    );
    expect(camp.currentAct).toBe(2);
    expect(camp.pendingRelicChoices).toHaveLength(3);
    expect(camp.mapScars).toHaveLength(1);
    expect(camp.mapScars[0]?.type).toBe('golden-bastion');

    // Reivindica 1 Relíquia permanente
    const chosenRelic = camp.pendingRelicChoices[0]!;
    camp = reduceAgonCampaign(camp, { type: 'CLAIM_RELIC', relicId: chosenRelic }, rng);
    expect(camp.pendingRelicChoices).toHaveLength(0);
    expect(camp.unlockedRelicIds).toEqual([chosenRelic]);

    // Ato 2: Vitória de um Arconte por Templos em Attica -> Nemesis Ascende com 'scourge-of-temples' + Jogador ganha Voto de Vingança
    const archonWinnerId = camp.nemesisRoster[0]!.id;
    camp = reduceAgonCampaign(
      camp,
      {
        type: 'RECORD_ACT_RESULT',
        winner: 'archon',
        winningArchonId: archonWinnerId,
        victoryMethod: 'temples',
        roundsPlayed: 7,
        scarRegionId: 'attica',
      },
      rng,
    );
    expect(camp.currentAct).toBe(3);
    expect(camp.vengeanceTokens).toBe(1);
    const ascended = camp.nemesisRoster.find((a) => a.id === archonWinnerId);
    expect(ascended?.victories).toBe(1);
    expect(ascended?.traitIds).toContain('scourge-of-temples');

    // Ato Final (3/3): dificuldade escala automaticamente de estrategos -> arconte e Cicatrizes são aplicadas no Mapa Real!
    expect(getEffectiveActDifficulty(camp)).toBe('arconte');
    const act3Setup = buildAgonSetupForCurrentAct(camp);
    expect(act3Setup.difficulty).toBe('arconte');
    expect(act3Setup.archons?.some((a) => a.name.includes('Flagelo dos Templos'))).toBe(true);

    const rawAct3Match = createInitialAgonState(act3Setup, rng);
    const scarredAct3Match = applyCampaignScarsToAgonState(rawAct3Match, camp);
    expect(scarredAct3Match.regions['laconia']?.fortified).toBe(true);
    expect(scarredAct3Match.regions['laconia']?.ownerPlayerId).toBe('human-player');
    expect(scarredAct3Match.regions['attica']?.hasTemple).toBe(true);

    // Ato 3 (Final): Jogador vence por Monsters em Epirus -> encerra Crônica e calcula Glória Final!
    camp = reduceAgonCampaign(
      camp,
      {
        type: 'RECORD_ACT_RESULT',
        winner: 'player',
        winningArchonId: null,
        victoryMethod: 'monsters',
        roundsPlayed: 8,
        scarRegionId: 'epirus',
      },
      rng,
    );
    expect(camp.completed).toBe(true);
    expect(camp.actHistory).toHaveLength(3);
    const finalScore = evaluateAgonCampaignScore(camp);
    expect(finalScore.playerWins).toBe(2);
    expect(finalScore.archonWins).toBe(1);
    expect(finalScore.distinctVictoryMethods).toBe(2);
    expect(finalScore.title).toBe('Estratego Imortal');
    expect(finalScore.totalGlory).toBeGreaterThan(80);
  });
});
