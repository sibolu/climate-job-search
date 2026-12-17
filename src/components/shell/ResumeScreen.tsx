"use client";

import { useRef, useState } from "react";

import type { Profile } from "@/lib/profile";
import { FIND_ROLES_PILL, findRolesGate, resumeProblem, resumeView, reviewSkillsLabel } from "@/lib/screens";

import ClimateInterests from "./ClimateInterests";
import StartOverDialog from "./StartOverDialog";

export interface ResumeScreenProps {
  profile: Profile;
  onToggleInterest: (area: string) => void;
  /** Reads the pasted resume, then finds climate roles in the same run. */
  onReadAndFindRoles: (resume: string) => void;
  /** Reads the pasted resume and stops at Skills & experience. */
  onReadAndReview: (resume: string) => void;
  /** Finds climate roles from a resume that has already been read. */
  onFindRoles: () => void;
  onReview: () => void;
  onOpenProfile: () => void;
  onDownloadProfile: () => void;
  onStartOver: () => void;
}

/** The two ways on, side by side: the one we want most people to take, and the detour. */
function NextStep({
  resumeRead,
  disabled = false,
  onFindRoles,
  onReview,
}: {
  resumeRead: boolean;
  disabled?: boolean;
  onFindRoles: () => void;
  onReview: () => void;
}) {
  return (
    <div className="cc-next-step">
      <button type="button" className="cc-btn" disabled={disabled} onClick={onFindRoles}>
        {FIND_ROLES_PILL.label}
      </button>
      <button type="button" className="cc-btn-secondary" onClick={onReview}>
        {reviewSkillsLabel(resumeRead)}
      </button>
    </div>
  );
}

/** Nothing read yet: the paste box, the interest question and the two buttons. */
function ResumeEntry({
  initialResume,
  profile,
  onToggleInterest,
  onReadAndFindRoles,
  onReadAndReview,
  onOpenProfile,
}: Pick<
  ResumeScreenProps,
  "profile" | "onToggleInterest" | "onReadAndFindRoles" | "onReadAndReview" | "onOpenProfile"
> & { initialResume: string }) {
  const [resume, setResume] = useState(initialResume);
  const [problem, setProblem] = useState<string | undefined>(undefined);
  const box = useRef<HTMLTextAreaElement | null>(null);

  function submit(read: (resume: string) => void) {
    const found = resumeProblem(resume);
    setProblem(found);
    if (found === undefined) read(resume);
    else box.current?.focus();
  }

  return (
    <>
      <h1 className="cc-h1">Your experience already fits climate work. Find out where.</h1>
      <p className="cc-lead">
        Explore the climate fields that could most use your skills, pick the roles that interest
        you, and get searches to run on LinkedIn.
      </p>

      <div className="cc-resume-card">
        <label className="cc-field-label" htmlFor="cc-resume">
          Paste your resume or bio
        </label>
        <textarea
          ref={box}
          id="cc-resume"
          className="cc-textarea"
          value={resume}
          aria-invalid={problem !== undefined}
          aria-describedby={problem === undefined ? undefined : "cc-resume-problem"}
          onChange={(event) => {
            setResume(event.target.value);
            setProblem(undefined);
          }}
        />
        {problem !== undefined ? (
          <p id="cc-resume-problem" className="cc-problem" role="alert">
            {problem}
          </p>
        ) : null}
        <ClimateInterests profile={profile} onToggle={onToggleInterest} />
        <NextStep
          resumeRead={false}
          onFindRoles={() => submit(onReadAndFindRoles)}
          onReview={() => submit(onReadAndReview)}
        />
        <p className="cc-note">You can change anything later.</p>
      </div>

      <p className="cc-after-card">
        <button type="button" className="cc-linkish" onClick={onOpenProfile}>
          Data policy
        </button>
      </p>
    </>
  );
}

/**
 * The Resume page (technical-plan.md D55, D56; decisions.md
 * 2026-12-17-default-1), always reachable from the nav. Before a paste it
 * collects the resume and the climate areas; after, it shows what was read,
 * keeps the areas editable, and holds the app's only "Start over".
 */
export default function ResumeScreen({
  profile,
  onToggleInterest,
  onReadAndFindRoles,
  onReadAndReview,
  onFindRoles,
  onReview,
  onOpenProfile,
  onDownloadProfile,
  onStartOver,
}: ResumeScreenProps) {
  const [confirming, setConfirming] = useState(false);
  const view = resumeView(profile);

  if (view.kind === "entry") {
    return (
      <div className="cc-resume">
        <ResumeEntry
          initialResume={view.resume}
          profile={profile}
          onToggleInterest={onToggleInterest}
          onReadAndFindRoles={onReadAndFindRoles}
          onReadAndReview={onReadAndReview}
          onOpenProfile={onOpenProfile}
        />
      </div>
    );
  }

  const gate = findRolesGate(profile);
  return (
    <div className="cc-resume">
      <h1 className="cc-h1">Your resume</h1>
      {view.kind === "notStored" ? (
        <p className="cc-lead">This profile was saved without its resume text.</p>
      ) : (
        <textarea
          className="cc-textarea cc-readonly"
          aria-label="Your resume or bio"
          readOnly
          value={view.resume}
        />
      )}
      <div className="cc-resume-card">
        <ClimateInterests profile={profile} onToggle={onToggleInterest} />
        <NextStep resumeRead disabled={!gate.enabled} onFindRoles={onFindRoles} onReview={onReview} />
        <p className="cc-note">
          {gate.enabled
            ? gate.note
            : "Every experience is left out. Include at least one under Skills & experience."}
        </p>
      </div>
      <div className="cc-cta-row cc-after-card">
        <span className="cc-note">To use a different resume, start over.</span>
        <button type="button" className="cc-btn-outline" onClick={() => setConfirming(true)}>
          Start over
        </button>
      </div>
      <StartOverDialog
        open={confirming}
        onDownload={onDownloadProfile}
        onStartOver={() => {
          setConfirming(false);
          onStartOver();
        }}
        onCancel={() => setConfirming(false)}
      />
    </div>
  );
}
