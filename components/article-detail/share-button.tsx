"use client";

import { useEffect, useState } from "react";
import { Check, Share2 } from "lucide-react";

import { Button } from "@/components/ui/button";

const COPIED_RESET_MS = 2000;

type ShareButtonProps = {
  title: string;
};

export function ShareButton({ title }: ShareButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (status === "idle") return;
    const timeout = window.setTimeout(() => setStatus("idle"), COPIED_RESET_MS);
    return () => window.clearTimeout(timeout);
  }, [status]);

  async function handleShare() {
    const url = window.location.href;

    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        // User dismissed the share sheet — nothing else to do.
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  const label = status === "copied" ? "Link copied" : status === "failed" ? "Copy failed" : "Share";

  return (
    <Button variant="text" size="sm" onClick={handleShare} aria-live="polite">
      {label}
      {status === "copied" ? (
        <Check aria-hidden strokeWidth={2} />
      ) : (
        <Share2 aria-hidden strokeWidth={2} />
      )}
    </Button>
  );
}
