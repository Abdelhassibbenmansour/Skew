import { Logo } from "@/components/brand/logo";
import { Container } from "@/components/ui/container";

export function SiteFooter() {
  return (
    <footer className="bg-ink text-white">
      <Container className="py-10">
        <div className="flex flex-col items-start gap-3">
          <Logo size="sm" tone="light" />
          <p className="max-w-45 text-body-sm text-white/70">
            Balanced news coverage, powered by AI.
          </p>
        </div>
        <div className="mt-8 border-t border-white/10 pt-6">
          <p className="text-caption text-white/60">© 2026 biasly News. All rights reserved.</p>
        </div>
      </Container>
    </footer>
  );
}
