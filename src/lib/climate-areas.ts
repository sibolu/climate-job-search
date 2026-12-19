/**
 * `climate-areas.ts` — the six climate areas a person can pick, and the one
 * click that picks or unpicks one (technical-plan.md D54).
 *
 * The picks are the only thing the app asks about what a person wants, they
 * are optional, and they rank: discovery lists fields in the picked areas
 * first and never filters on them. Nothing else about what the person wants
 * is asked or guessed (decisions.md 2026-12-17-default-3).
 *
 * Pure and browser-safe: imports only `profile.ts`.
 */

import { type Profile, setClimateInterests } from "./profile";

/**
 * The areas offered, in display order. Fixed here rather than read from the
 * reference collection, whose `sector_group` is coarser than these.
 */
export const CLIMATE_AREAS: readonly string[] = [
  "Circular Economy",
  "Built Environment",
  "Transportation",
  "Energy",
  "Food & Agriculture",
  "Carbon Removal",
];

function areaKey(value: string): string {
  return value.replace(/\s+/g, " ").trim().toLowerCase();
}

/** True when the person has picked this area, however its case is written in the file. */
export function isClimateInterest(p: Profile, area: string): boolean {
  return p.preferences.climateInterests.some((v) => areaKey(v) === areaKey(area));
}

/**
 * One click on an area: adds it when it is absent and removes it when it is
 * present, so any number can be picked, and none is a valid answer. A pick is
 * written in {@link CLIMATE_AREAS}' spelling; a value added to the file by
 * hand that is not one of the six is kept.
 */
export function toggleClimateInterest(p: Profile, value: string): Profile {
  const key = areaKey(value);
  if (key === "") return p;
  const current = p.preferences.climateInterests;
  if (isClimateInterest(p, value)) return setClimateInterests(p, current.filter((v) => areaKey(v) !== key));
  return setClimateInterests(p, [...current, CLIMATE_AREAS.find((a) => areaKey(a) === key) ?? value.trim()]);
}
