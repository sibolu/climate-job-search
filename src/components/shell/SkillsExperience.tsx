"use client";

import { useState } from "react";

import type { Card, Profile } from "@/lib/profile";
import { activeCardSkills, activeSkills } from "@/lib/profile";
import { FIND_ROLES_PILL, HIGHLIGHTS_SHOWN, findRolesGate, highlightsFromText, highlightsToText } from "@/lib/screens";

export interface SkillsExperienceProps {
  profile: Profile;
  onExclude: (cardId: string, excluded: boolean) => void;
  onEditCard: (card: Card) => void;
  onRemoveSkill: (skill: string) => void;
  onRestoreSkill: (skill: string) => void;
  onFindRoles: () => void;
}

function HighlightList({ lines }: { lines: readonly string[] }) {
  return (
    <ul className="cc-highlights">
      {lines.map((line) => (
        <li key={line}>{line}</li>
      ))}
    </ul>
  );
}

/**
 * The Skills & experience screen: the skills read from the resume, then one
 * card per experience holding the person's own resume lines (decisions.md
 * 2026-12-17-default-2), and one button. An optional stop: most people reach
 * their roles straight from the Resume page (2026-12-17-default-1) and come
 * here to sharpen them. Corrections happen here, through the UI (D42).
 */
export default function SkillsExperience({
  profile,
  onExclude,
  onEditCard,
  onRemoveSkill,
  onRestoreSkill,
  onFindRoles,
}: SkillsExperienceProps) {
  const [editing, setEditing] = useState<string | undefined>(undefined);
  const gate = findRolesGate(profile);
  // Skills are accepted unless removed: no confirm step (technical-plan.md D53).
  const skills = activeSkills(profile);
  const removed = profile.skills.excluded;

  return (
    <section>
      <h1 className="cc-h2">Your skills and experience</h1>
      <p className="cc-sub">
        Edit or remove anything that&apos;s off. The better this matches you, the more relevant your
        climate roles will be.
      </p>

      {skills.length + removed.length > 0 ? (
        <div className="cc-block">
          <h2 className="cc-h3">Skills</h2>
          <p className="cc-note">Inferred from your resume.</p>
          <div className="cc-chips">
            {skills.map((skill) => (
              <span key={skill} className="cc-skill">
                <span>{skill}</span>
                <button
                  type="button"
                  className="cc-skill-btn"
                  aria-label={`Remove ${skill}`}
                  title="Remove"
                  onClick={() => onRemoveSkill(skill)}
                >
                  ×
                </button>
              </span>
            ))}
            {removed.map((skill) => (
              <span key={`removed-${skill}`} className="cc-skill cc-skill-removed">
                <s>{skill}</s>
                <button
                  type="button"
                  className="cc-skill-btn"
                  aria-label={`Add ${skill} back`}
                  title="Add back"
                  onClick={() => onRestoreSkill(skill)}
                >
                  +
                </button>
              </span>
            ))}
          </div>
        </div>
      ) : null}

      <div className="cc-block">
        <h2 className="cc-h3">Experience</h2>
        <p className="cc-note">In your own words, from your resume.</p>
        <div className="cc-grid">
          {profile.cards.map((card) =>
            editing === card.id ? (
              <CardEditor
                key={card.id}
                card={card}
                skills={activeCardSkills(profile, card)}
                onCancel={() => setEditing(undefined)}
                onSave={(next) => {
                  onEditCard(next);
                  setEditing(undefined);
                }}
              />
            ) : (
              <article key={card.id} className="cc-card" data-excluded={card.excluded}>
                <div className="cc-card-head">
                  <h3 className="cc-card-title">{card.title}</h3>
                  {card.excluded ? <span className="cc-card-flag">Left out</span> : null}
                </div>
                <HighlightList lines={card.highlights.slice(0, HIGHLIGHTS_SHOWN)} />
                {card.highlights.length > HIGHLIGHTS_SHOWN ? (
                  <details className="cc-details">
                    <summary>Show {card.highlights.length - HIGHLIGHTS_SHOWN} more</summary>
                    <HighlightList lines={card.highlights.slice(HIGHLIGHTS_SHOWN)} />
                  </details>
                ) : null}
                <div className="cc-chips">
                  {activeCardSkills(profile, card).map((skill) => (
                    <span key={skill} className="cc-chip">
                      {skill}
                    </span>
                  ))}
                </div>
                <div className="cc-card-footer">
                  <button
                    type="button"
                    className="cc-btn-outline"
                    aria-label={`Edit ${card.title}`}
                    onClick={() => setEditing(card.id)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="cc-btn-outline"
                    aria-label={`${card.excluded ? "Include" : "Leave out"} ${card.title}`}
                    onClick={() => onExclude(card.id, !card.excluded)}
                  >
                    {card.excluded ? "Include" : "Leave out"}
                  </button>
                </div>
              </article>
            ),
          )}
        </div>
      </div>

      <div className="cc-roles-footer">
        <button type="button" className="cc-btn" disabled={!gate.enabled} onClick={onFindRoles}>
          {FIND_ROLES_PILL.label}
        </button>
        <span className="cc-note">{gate.note}</span>
      </div>
    </section>
  );
}

interface CardEditorProps {
  card: Card;
  /** The card's skills in use: removed ones stay out of the box, so saving never brings them back. */
  skills: string[];
  onSave: (card: Card) => void;
  onCancel: () => void;
}

function CardEditor({ card, skills, onSave, onCancel }: CardEditorProps) {
  const [draft, setDraft] = useState({
    title: card.title,
    highlights: highlightsToText(card.highlights),
    skills: skills.join(", "),
  });

  const set = (key: keyof typeof draft) => (value: string) =>
    setDraft((current) => ({ ...current, [key]: value }));

  return (
    <article className="cc-card" aria-label={`Editing ${card.title}`}>
      <Labelled label="Title" value={draft.title} onChange={set("title")} autoFocus />
      <Labelled
        label="What you did, one per line"
        value={draft.highlights}
        onChange={set("highlights")}
        multiline
      />
      <Labelled label="Skills (comma separated)" value={draft.skills} onChange={set("skills")} />
      <div className="cc-card-footer">
        <button
          type="button"
          className="cc-btn-outline cc-btn-outline-main"
          disabled={draft.title.trim() === ""}
          onClick={() =>
            onSave({
              ...card,
              title: draft.title.trim(),
              highlights: highlightsFromText(draft.highlights),
              skills: draft.skills
                .split(",")
                .map((skill) => skill.trim())
                .filter((skill) => skill !== ""),
            })
          }
        >
          Save
        </button>
        <button type="button" className="cc-btn-outline" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </article>
  );
}

function Labelled({
  label,
  value,
  onChange,
  multiline = false,
  autoFocus = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  /** Editing starts here: the button that opened the editor is gone. */
  autoFocus?: boolean;
}) {
  return (
    <label className="cc-edit-label">
      <span className="cc-field-label">{label}</span>
      {multiline ? (
        <textarea
          className="cc-field-input"
          rows={8}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <input
          className="cc-field-input"
          // The editor replaces the card the person was on, so focus starts here.
          autoFocus={autoFocus}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </label>
  );
}
