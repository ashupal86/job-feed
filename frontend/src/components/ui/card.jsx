import { cn } from "../../lib/utils";

export function Card({ className, ...props }) {
  return (
    <article
      className={cn(
        "rounded-2xl border border-black/[0.07] bg-white text-ink shadow-soft",
        className,
      )}
      {...props}
    />
  );
}
