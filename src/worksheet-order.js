import { worksheetCards } from "../supabase/functions/_shared/card-text.js";

export function worksheetSections(result, draft, catalog) {
  const base = new Set(catalog.filter((m) => m.basis).map((m) => m.id));
  const groups = [[], []];
  for (const mechanism of result.mechanisms) {
    const isBase =
      base.has(mechanism.mechanismId) &&
      !draft.priority?.promoted?.includes(mechanism.mechanismId);
    groups[Number(isBase)].push(mechanism);
  }
  return groups;
}

export function orderedSheetCards(result, groups) {
  const cards = worksheetCards(result);
  const positions = new Map(groups.flat().map((m, i) => [m.mechanismId, i]));
  return [...cards].sort(
    (a, b) =>
      (positions.get(a.mechanismId) ?? Infinity) -
      (positions.get(b.mechanismId) ?? Infinity),
  );
}
