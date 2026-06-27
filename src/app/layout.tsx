import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { ThemeAutoInit } from "@/components/layout/ThemeAutoInit";
import { QueryProvider } from "@/components/layout/QueryProvider";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: { default: "Storyteller Atlas", template: "%s | Storyteller Atlas" },
  description:
    "Preserving India's hyperlocal heritage — documented history meets living legend",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="classic"
          enableSystem={false}
          themes={[
            "classic",
            "vasanta",
            "grishma",
            "varsha",
            "sharad",
            "hemanta",
            "shishira",
            "royal",
            "sepia",
            "midnight",
          ]}
          value={{
            classic: "theme-classic",
            vasanta: "theme-vasanta",
            grishma: "theme-grishma",
            varsha: "theme-varsha",
            sharad: "theme-sharad",
            hemanta: "theme-hemanta",
            shishira: "theme-shishira",
            royal: "theme-royal",
            sepia: "theme-sepia",
            midnight: "theme-midnight",
          }}
        >
          <ThemeAutoInit />
          <QueryProvider>
            {children}
            <Toaster
              position="bottom-right"
              toastOptions={{
                style: {
                  background: "#FFFDF7",
                  border: "1px solid #E8DCC8",
                  color: "#1A0F00",
                },
              }}
            />
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
