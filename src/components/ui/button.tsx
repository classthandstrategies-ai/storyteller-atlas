"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-saffron-400 text-white hover:bg-saffron-500 shadow-sm",
        outline:
          "border border-saffron-400 bg-transparent text-saffron-400 hover:bg-saffron-400/10",
        ghost:
          "bg-transparent text-ink-900 hover:bg-saffron-400/10 hover:text-saffron-400",
        destructive: "bg-red-600 text-white hover:bg-red-700 shadow-sm",
        gold: "bg-gold-500 text-ink-900 hover:bg-gold-500 shadow-sm font-semibold",
      },
      size: {
        sm: "h-8 px-3 text-xs rounded-md",
        md: "h-10 px-4 py-2",
        lg: "h-12 px-6 text-base rounded-lg",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    // When `asChild` is set, render the single child element (e.g. a Next.js
    // <Link>) with the button styles applied to it, instead of nesting it
    // inside a real <button>. This avoids invalid markup like <button><a/>.
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
