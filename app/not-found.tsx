import Link from "next/link";
import { AppTop } from "@/components/app-shell";

export default function NotFound() {
  return (
    <div className="as">
      <a className="as-skip" href="#main">Skip to content</a>
      <AppTop name="Goals" tagline="Break a goal into steps and tick them off" />
      <div className="as-page">
        <main id="main" className="as-main">
          <div className="as-empty">
            <strong>Page not found</strong>
            This page does not exist.
          </div>
          <p><Link className="as-button" href="/">Back to Goals</Link></p>
        </main>
      </div>
    </div>
  );
}
