import AppShell from "@/components/shell/AppShell";
import { testVersionLabel } from "@/lib/screens";

/**
 * `APP_ENV` is server-only, so it is read here and only the marker text goes
 * to the client shell (technical-plan.md D75). The page is prerendered, so the
 * value is the one present at build time; each environment builds with its own.
 */
export default function Home() {
  return <AppShell testVersion={testVersionLabel(process.env.APP_ENV)} />;
}
