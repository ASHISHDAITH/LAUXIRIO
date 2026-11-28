import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Salon operations | Velvet Salon and Spa",
  description: "Private salon appointment-management interface.",
  alternates: {},
  openGraph: {},
  twitter: {},
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return children;
}
