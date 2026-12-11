import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Home from "@/app/page";

describe("home page", () => {
  it("renders the everyday sample goals, their steps, progress and the local-only note on the App shell", () => {
    const html = renderToString(<Home />);
    expect(html).toContain("Active goals");
    expect(html).toContain("Run 10 km this month");
    expect(html).toContain("Pick a route near home");
    expect(html).toContain("1 of 3 steps done");
    expect(html).toContain("22% average progress");
    expect(html).toContain("In progress");
    expect(html).toContain('aria-valuenow="33"');
    expect(html).toContain("Saved in this browser only");
  });
});
