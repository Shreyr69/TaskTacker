import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground hover:bg-primary/80",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80",
        outline: "text-foreground",
        "priority-critical":
          "border-transparent bg-priority-critical text-white hover:bg-priority-critical/90 hover:scale-105 transition-all duration-200 cursor-default",
        "priority-high":
          "border-transparent bg-priority-high text-white hover:bg-priority-high/90 hover:scale-105 transition-all duration-200 cursor-default",
        "priority-normal":
          "border-transparent bg-priority-normal text-white hover:bg-priority-normal/90 hover:scale-105 transition-all duration-200 cursor-default",
        "priority-low":
          "border-transparent bg-priority-low text-white hover:bg-priority-low/90 hover:scale-105 transition-all duration-200 cursor-default",
        "status-new":
          "border-transparent bg-status-new text-white hover:bg-status-new/80 transition-all duration-200 cursor-default",
        "status-progress":
          "border-transparent bg-status-progress text-white hover:bg-status-progress/80 transition-all duration-200 cursor-default",
        "status-hold":
          "border-transparent bg-status-hold text-white hover:bg-status-hold/80 transition-all duration-200 cursor-default",
        "status-testing":
          "border-transparent bg-status-testing text-white hover:bg-status-testing/80 transition-all duration-200 cursor-default",
        "status-completed":
          "border-transparent bg-status-completed text-white hover:bg-status-completed/80 transition-all duration-200 cursor-default",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
