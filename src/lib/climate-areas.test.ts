import { describe, expect, it } from "vitest";

import { CLIMATE_AREAS, isClimateInterest, toggleClimateInterest } from "./climate-areas";
import { emptyProfile, parseProfile, serializeProfile, setClimateInterests } from "./profile";

describe("CLIMATE_AREAS", () => {
  it("lists six distinct areas", () => {
    expect(CLIMATE_AREAS).toHaveLength(6);
    expect(new Set(CLIMATE_AREAS.map((a) => a.toLowerCase())).size).toBe(6);
  });
});

describe("isClimateInterest", () => {
  it("matches however the case and spacing are written in the file", () => {
    const p = setClimateInterests(emptyProfile(), ["  built   ENVIRONMENT "]);
    expect(isClimateInterest(p, "Built Environment")).toBe(true);
    expect(isClimateInterest(p, "Energy")).toBe(false);
  });
});

describe("toggleClimateInterest", () => {
  it("adds an area in the list's spelling, then removes it on a second click", () => {
    const on = toggleClimateInterest(emptyProfile(), "energy");
    expect(on.preferences.climateInterests).toEqual(["Energy"]);
    const both = toggleClimateInterest(on, "Transportation");
    expect(both.preferences.climateInterests).toEqual(["Energy", "Transportation"]);
    expect(toggleClimateInterest(both, "ENERGY").preferences.climateInterests).toEqual(["Transportation"]);
  });

  it("keeps a hand-added value that is not one of the six, and ignores a blank click", () => {
    const p = setClimateInterests(emptyProfile(), ["ocean shipping"]);
    expect(toggleClimateInterest(p, "Energy").preferences.climateInterests).toEqual(["ocean shipping", "Energy"]);
    expect(toggleClimateInterest(p, "   ")).toBe(p);
  });

  it("writes only Preferences, and round-trips", () => {
    const p = toggleClimateInterest(toggleClimateInterest(emptyProfile(), "Food & Agriculture"), "Carbon Removal");
    expect({ ...p, preferences: emptyProfile().preferences }).toEqual(emptyProfile());
    expect(parseProfile(serializeProfile(p)).profile).toEqual(p);
  });
});
