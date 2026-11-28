import { Fragment, type ComponentProps, type ReactNode } from "react";

import { cn } from "@/lib/utils";

export function Card({ className, ...props }: ComponentProps<"article">) {
  return (
    <article
      className={cn(
        "flex flex-col gap-5 rounded-lg border border-border bg-white p-4 shadow-sm md:flex-row",
        className,
      )}
      {...props}
    />
  );
}

type CardMediaProps = ComponentProps<"div"> & {
  overlay?: ReactNode;
};

export function CardMedia({ className, overlay, children, ...props }: CardMediaProps) {
  return (
    <div
      className={cn(
        "relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-md bg-background-secondary md:w-[44%]",
        className,
      )}
      {...props}
    >
      {children}
      {overlay ? <div className="absolute top-3 right-3 text-white">{overlay}</div> : null}
    </div>
  );
}

export function CardContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("flex min-w-0 flex-1 flex-col gap-3 py-1 md:pr-2", className)}
      {...props}
    />
  );
}

type CardMetaProps = {
  items: string[];
  className?: string;
};

export function CardMeta({ items, className }: CardMetaProps) {
  return (
    <p className={cn("flex flex-wrap items-center gap-x-2 text-body-sm font-medium text-ink", className)}>
      {items.map((item, index) => (
        <Fragment key={`${item}-${index}`}>
          {index > 0 ? (
            <span aria-hidden className="text-ink-muted">
              •
            </span>
          ) : null}
          <span>{item}</span>
        </Fragment>
      ))}
    </p>
  );
}

export function CardTitle({ className, ...props }: ComponentProps<"h3">) {
  return <h3 className={cn("line-clamp-2 text-h3 text-ink", className)} {...props} />;
}

export function CardDescription({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("line-clamp-2 text-body text-ink-muted", className)} {...props} />;
}

export function CardFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "mt-auto flex flex-wrap items-center gap-6 pt-1 text-body-sm text-ink-muted [&_svg]:size-[18px] [&_svg]:shrink-0",
        className,
      )}
      {...props}
    />
  );
}

export function CardFooterItem({ className, ...props }: ComponentProps<"span">) {
  return <span className={cn("inline-flex items-center gap-2", className)} {...props} />;
}
