import { Suspense } from "react";
import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <main className="grid min-h-[calc(100vh-0px)] place-items-center bg-[#0a0a0a] px-4 py-10">
      <Suspense fallback={<div className="h-96 w-full max-w-md animate-pulse rounded-3xl border border-[#1f1f1f] bg-[#111111]" />}>
        <SignUp
          routing="path"
          path="/signup"
          signInUrl="/signin"
          forceRedirectUrl="/onboarding"
          fallbackRedirectUrl="/onboarding"
          appearance={{
            elements: {
              rootBox: "mx-auto",
              cardBox: "border border-[#1f1f1f] rounded-3xl",
              card: "bg-[#111111]",
              headerTitle: "text-white",
              headerSubtitle: "text-zinc-400",
              formButtonPrimary: "bg-[#d4ff00] text-black hover:bg-[#e1ff52] rounded-full",
              footerActionLink: "text-[#d4ff00]",
            },
          }}
        />
      </Suspense>
    </main>
  );
}
