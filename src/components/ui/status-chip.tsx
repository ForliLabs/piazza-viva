import type { HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const statusChipVariants = cva(
  "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold",
  {
    variants: {
      variant: {
        neutral: "bg-zinc-100 text-zinc-700",
        success: "bg-emerald-50 text-emerald-700",
        warning: "bg-amber-50 text-amber-800",
        danger: "bg-red-50 text-red-700",
        info: "bg-sky-50 text-sky-700",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

type StatusChipProps = HTMLAttributes<HTMLSpanElement> &
  VariantProps<typeof statusChipVariants>;

export function StatusChip({ className, variant, ...props }: StatusChipProps) {
  return <span className={cn(statusChipVariants({ variant }), className)} {...props} />;
}
