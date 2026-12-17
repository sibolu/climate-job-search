"use client";

import type { Profile } from "@/lib/profile";
import { INTEREST_NOTE, INTEREST_QUESTION, interestPills } from "@/lib/screens";

export interface ClimateInterestsProps {
  profile: Profile;
  onToggle: (area: string) => void;
}

/** The one optional question, asked on the Resume page (technical-plan.md D54). */
export default function ClimateInterests({ profile, onToggle }: ClimateInterestsProps) {
  return (
    <fieldset className="cc-interests">
      <legend className="cc-field-label">
        {INTEREST_QUESTION} <span className="cc-optional">Optional</span>
      </legend>
      <p className="cc-note">{INTEREST_NOTE}</p>
      <div className="cc-chips">
        {interestPills(profile).map(({ area, pressed }) => (
          <button
            key={area}
            type="button"
            className="cc-pill"
            aria-pressed={pressed}
            onClick={() => onToggle(area)}
          >
            {area}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
