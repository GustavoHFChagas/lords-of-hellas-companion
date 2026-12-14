import type { RulesetId } from '../models/ruleset';
import { SaveEnvelopeV1Schema, type SaveEnvelopeV1 } from '../wire/saveEnvelope';

export interface SessionRecord {
  readonly sessionId: string;
  readonly modeId: SaveEnvelopeV1['modeId'];
  readonly ruleset: RulesetId;
  readonly updatedAtIso: string;
  readonly payload: Readonly<Record<string, unknown>>;
}

export function serializeSessionRecord(record: SessionRecord): SaveEnvelopeV1 {
  return SaveEnvelopeV1Schema.parse({
    schemaVersion: 1,
    sessionId: record.sessionId,
    modeId: record.modeId,
    ruleset: record.ruleset,
    updatedAtIso: record.updatedAtIso,
    payload: { ...record.payload },
  });
}

export function parseSessionRecord(raw: unknown): SessionRecord {
  const parsed = SaveEnvelopeV1Schema.parse(raw);
  return {
    sessionId: parsed.sessionId,
    modeId: parsed.modeId,
    ruleset: parsed.ruleset,
    updatedAtIso: parsed.updatedAtIso,
    payload: parsed.payload,
  };
}
