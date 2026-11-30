import type { Metadata } from "next";
import "./globals.css";
import { SWRProvider } from "./swr-provider";

export const metadata: Metadata = {
  title: {
    default: "Posts Explorer",
    template: "%s | Posts Explorer",
  },
  description:
    "Browse posts and filter them by author, even on a weak connection.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <SWRProvider>{children}</SWRProvider>
      </body>
    </html>
  );
}
