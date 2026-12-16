import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { AnchorHTMLAttributes } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { usePathname } from "next/navigation";
import SiteChrome from "@/components/SiteChrome";

vi.mock("next/navigation", () => ({ usePathname: vi.fn() }));

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>{children}</a>
  ),
}));

const originalMatchMedia = window.matchMedia;

beforeEach(() => {
  vi.mocked(usePathname).mockReturnValue("/journal/a-guide-to-dimensional-colour");
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: vi.fn((query: string) => ({
      matches: query.includes("max-width: 980px"),
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  Object.defineProperty(window, "matchMedia", { configurable: true, value: originalMatchMedia });
});

describe("Site navigation", () => {
  it("keeps the parent Journal link active on nested article routes", () => {
    render(<SiteChrome><main id="main"><h1>Article</h1></main></SiteChrome>);
    const navigation = within(screen.getByRole("navigation", { name: "Main navigation" }));

    expect(navigation.getByRole("link", { name: "Journal" })).toHaveAttribute("aria-current", "page");
    expect(navigation.getByRole("link", { name: "Services" })).not.toHaveAttribute("aria-current");
  });

  it("locks mobile page scroll while open and restores focus and scroll on Escape", async () => {
    const user = userEvent.setup();
    render(<SiteChrome><main id="main"><h1>Article</h1></main></SiteChrome>);
    const menuButton = screen.getByRole("button", { name: "Open menu" });

    await user.click(menuButton);
    expect(screen.getByRole("button", { name: "Close menu" })).toHaveAttribute("aria-expanded", "true");
    expect(document.body.style.overflow).toBe("hidden");

    await user.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Open menu" })).toHaveFocus();
    expect(document.body.style.overflow).toBe("");
  });

  it("does not lock document scrolling for a desktop menu state", async () => {
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: vi.fn((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
    const user = userEvent.setup();
    render(<SiteChrome><main id="main"><h1>Article</h1></main></SiteChrome>);
    await user.click(screen.getByRole("button", { name: "Open menu" }));
    expect(document.body.style.overflow).toBe("");
  });
});
