import { Suspense } from "react";
import { Show, SignInButton, UserButton } from "@clerk/nextjs";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Same footprint as the Login button so the header doesn't shift while auth streams in. */
function AuthPlaceholder() {
  return <div aria-hidden className="h-10 w-[88px] md:w-[104px]" />;
}

/** Login button when signed out, Clerk user menu when signed in. */
export function HeaderAuth() {
  return (
    <Suspense fallback={<AuthPlaceholder />}>
      <Show when="signed-out">
        <SignInButton mode="redirect">
          <button
            type="button"
            className={cn(buttonVariants({ variant: "outline" }), "px-6 md:px-8")}
          >
            Login
          </button>
        </SignInButton>
      </Show>
      <Show when="signed-in">
        <div className="flex h-10 items-center">
          <UserButton />
        </div>
      </Show>
    </Suspense>
  );
}
