import type { RuleDiffEntry } from '../../models/ruleset';
import { UP32_RULE_DIFFS } from '../data/up32Catalog';

export type DiffCategoryFilter = RuleDiffEntry['category'] | 'all';

export function filterUp32Diffs(
  category: DiffCategoryFilter,
  query: string,
): readonly RuleDiffEntry[] {
  const q = query.trim().toLowerCase();
  return UP32_RULE_DIFFS.filter((entry) => {
    if (category !== 'all' && entry.category !== category) {
      return false;
    }
    if (!q) return true;
    return (
      entry.title.toLowerCase().includes(q) ||
      entry.officialText.toLowerCase().includes(q) ||
      entry.up32Text.toLowerCase().includes(q)
    );
  });
}
