import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import NotFound from "@/app/not-found";
import RouteError from "@/app/error";
import GlobalError from "@/app/global-error";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("NotFound", () => {
  it("shows an on-brand recovery message with a single H1 and a home link", () => {
    render(<NotFound />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/nothing here/i);
    expect(screen.getByRole("link", { name: /return home/i })).toHaveAttribute("href", "/");
  });
});

describe("Route error boundary", () => {
  it("renders recovery UI and calls reset exactly once when activated", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const reset = vi.fn();
    const error = Object.assign(new Error("boom"), { digest: "digest-123" });

    render(<RouteError error={error} reset={reset} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/regroup/i);

    await userEvent.click(screen.getByRole("button", { name: /try again/i }));
    expect(reset).toHaveBeenCalledTimes(1);
  });

  it("never renders the raw error message", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const error = Object.assign(new Error("SENSITIVE_DETAIL_42"), { digest: "d" });
    render(<RouteError error={error} reset={() => {}} />);
    expect(document.body.textContent).not.toContain("SENSITIVE_DETAIL_42");
  });
});

describe("Global error boundary", () => {
  it("renders a self-contained document with recovery actions", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const error = Object.assign(new Error("SENSITIVE_DETAIL_42"), { digest: "d" });
    const html = renderToStaticMarkup(<GlobalError error={error} reset={() => {}} />);

    expect(html).toContain("<html");
    expect(html).toContain("<body");
    expect(html).toContain("Try again");
    expect(html).toContain('href="/"');
    expect(html).not.toContain("SENSITIVE_DETAIL_42");
  });
});
