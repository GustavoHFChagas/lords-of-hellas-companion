import type {
  ModePhysicalSetupSpec,
  PhysicalSetupContext,
  PhysicalSetupModeId,
} from '../models/setupChecklist';
import { buildPhysicalSetupSpec } from '../logic/data/modeSetupChecklists';

export function getPhysicalSetupSpec(
  modeId: PhysicalSetupModeId,
  context?: PhysicalSetupContext,
): ModePhysicalSetupSpec {
  return buildPhysicalSetupSpec(modeId, context);
}
