import type { Metadata } from "next";
import { Suspense } from "react";
import { SignUp } from "@clerk/nextjs";

export const metadata: Metadata = {
  title: "Create account · biasly News",
};

export default function SignUpPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12 md:py-16">
      <Suspense>
        <SignUp />
      </Suspense>
    </main>
  );
}
