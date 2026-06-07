import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import Providers from "@/components/Providers";

export const metadata: Metadata = {
  title: {
    default: "StartupForge — Build Your Dream Team",
    template: "%s | StartupForge",
  },
  description:
    "StartupForge is the ultimate platform for startup founders to recruit collaborators and for professionals to join exciting startups.",
  keywords: ["startup", "team building", "founders", "collaborators", "jobs", "opportunities"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                const theme = localStorage.getItem('theme') || 'light';
                document.documentElement.setAttribute('data-theme', theme);
              })()
            `,
          }}
        />
      </head>
      <body>
        <Providers>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: "#1e1b4b",
                color: "var(--text-primary)",
                border: "1px solid rgba(99,102,241,0.3)",
                borderRadius: "12px",
                fontFamily: "Inter, sans-serif",
              },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
