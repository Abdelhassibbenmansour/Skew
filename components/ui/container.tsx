import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/** Page container: 1280px max width, 24px side margins. */
export function Container({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-page px-6", className)} {...props} />;
}
