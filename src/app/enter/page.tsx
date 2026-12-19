import type { Metadata } from "next";

import { testVersionLabel } from "@/lib/screens";

export const metadata: Metadata = {
  title: "Enter your access code",
};

/**
 * Entry screen for a personal access code (technical-plan.md §1 "Access",
 * D68). A plain form post so the gate works without client JavaScript;
 * `/api/enter` sets the session cookie and redirects to the workspace. Codes
 * are shown as XXXX-XXXX-XXXX-XXXX; case, dashes and spaces do not matter.
 * The test version says so above the heading (D75); `APP_ENV` is read at
 * build time, since the page is prerendered.
 */
export default function EnterPage() {
  const testVersion = testVersionLabel(process.env.APP_ENV);
  return (
    <main className="cc-gate">
      {testVersion !== null ? (
        <p>
          <span className="cc-badge cc-badge-test">{testVersion}</span>
        </p>
      ) : null}
      <h1 className="cc-h1">Climate Career Exploration Tool</h1>
      <p>This alpha is open to invited fellows. Enter your access code.</p>
      <form method="post" action="/api/enter">
        <label className="cc-field-label" htmlFor="code">Access code</label>
        <input
          id="code"
          className="cc-field-input"
          name="code"
          type="text"
          placeholder="XXXX-XXXX-XXXX-XXXX"
          autoComplete="off"
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
          autoFocus
          required
        />
        <button type="submit" className="cc-btn">Enter</button>
      </form>
    </main>
  );
}
