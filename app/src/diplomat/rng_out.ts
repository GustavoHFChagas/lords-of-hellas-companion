import type { RngPort } from '../models/rng';

/** PRNG determinístico Mulberry32 (para testes, replays e IA reproduzível) */
export function createSeededRng(seed: number): RngPort {
  let state = seed >>> 0;

  const nextFloat = (): number => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  return {
    nextFloat,
    nextInt(min: number, max: number): number {
      const low = Math.ceil(min);
      const high = Math.floor(max);
      return Math.floor(nextFloat() * (high - low + 1)) + low;
    },
  };
}

export function createCryptoSeed(): number {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0] ?? 1337;
}
