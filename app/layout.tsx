import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "My Tasks | To-Do List Application",
  description:
    "Personal task list with add, complete, and delete functionality persisted in browser localStorage.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
