import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { AnchorHTMLAttributes, ImgHTMLAttributes } from "react";
import { ServiceExplorer } from "@/components/InteractiveSections";
import { services } from "@/config/content";

vi.mock("next/image", () => ({
  default: (props: ImgHTMLAttributes<HTMLImageElement>) => <img {...props} />
}));

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>{children}</a>
  ),
}));

describe("Live service discovery", () => {
  it("exposes service category filters with useful result counts", () => {
    render(<ServiceExplorer variant="page" services={services} />);

    expect(screen.getByRole("button", { name: "All (6 services)" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Haircuts (2 services)" })).toHaveAttribute("aria-controls", "service-results");
    expect(screen.getByRole("button", { name: "Colour (2 services)" })).toBeInTheDocument();
  });

  it("announces concise results and restores all services from the reset action", async () => {
    const user = userEvent.setup();
    render(<ServiceExplorer variant="page" services={services} />);

    await user.click(screen.getByRole("button", { name: "Haircuts (2 services)" }));
    expect(screen.getByRole("status")).toHaveTextContent("Showing 2 of 6 services");
    expect(screen.getByRole("heading", { name: "Signature cut" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Grooming ritual" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Dimensional colour" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /show all services/i }));
    expect(screen.getByRole("status")).toHaveTextContent("Showing all 6 services");
    expect(screen.getByRole("heading", { name: "Dimensional colour" })).toBeInTheDocument();
  });

  it("keeps the result list out of the live region", async () => {
    const user = userEvent.setup();
    const { container } = render(<ServiceExplorer variant="page" services={services} />);

    await user.click(screen.getByRole("button", { name: "Colour (1 service)" }));
    expect(container.querySelector(".service-list")).not.toHaveAttribute("aria-live");
    expect(screen.getByRole("status")).toHaveAttribute("aria-atomic", "true");
  });

  it("keeps the contact fallback available for every service", () => {
    render(<ServiceExplorer variant="page" services={services} />);
    const contactLinks = screen.getAllByRole("link", { name: "Contact the salon" });
    expect(contactLinks).toHaveLength(services.length);
    for (const link of contactLinks) expect(link).toHaveAttribute("href", "/contact");
  });
});
