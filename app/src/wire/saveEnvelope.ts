import { z } from 'zod';

export const SaveEnvelopeV1Schema = z.object({
  schemaVersion: z.literal(1),
  sessionId: z.string().min(1),
  modeId: z.enum([
    'competitive',
    'competitive-up32',
    'persian-invasion',
    'kronos-extinction',
    'steelheart-automa',
    'agon-archons',
  ]),
  ruleset: z.enum(['official', 'up-3.2']),
  updatedAtIso: z.string().datetime(),
  payload: z.record(z.string(), z.unknown()),
});

export type SaveEnvelopeV1 = z.infer<typeof SaveEnvelopeV1Schema>;
