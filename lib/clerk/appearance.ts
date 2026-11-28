import type { ComponentProps } from "react";
import type { ClerkProvider } from "@clerk/nextjs";

type ClerkAppearance = NonNullable<ComponentProps<typeof ClerkProvider>["appearance"]>;

/** Maps biasly design tokens (app/globals.css) onto Clerk's hosted components. */
export const clerkAppearance: ClerkAppearance = {
  variables: {
    colorPrimary: "#0d0d0f",
    colorForeground: "#0d0d0f",
    colorMutedForeground: "#6b7280",
    colorDanger: "#b42318",
    colorBorder: "#e5e7eb",
    borderRadius: "8px",
    fontFamily: "var(--font-poppins), ui-sans-serif, system-ui, sans-serif",
  },
  elements: {
    card: { boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)" },
    formButtonPrimary: { "&:hover": { backgroundColor: "#1f1f23" } },
  },
};
