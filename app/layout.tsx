// app/layout.tsx
import { Button } from "@mantine/core";
import "./globals.css";
import "@mantine/core/styles.css";
import "@mantine/notifications/styles.css";

import { MantineProvider } from "@mantine/core";
import Navigation from "./components/Navigation";

export const metadata = {
  title: "Next Routing Workshop",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <MantineProvider>
          <header style={{ padding: "1rem", borderBottom: "1px solid #ddd" }}>
            <Navigation />
          </header>

          <main style={{ padding: "1rem" }}>{children}</main>

          
        </MantineProvider>
      </body>
    </html>
  );
}
