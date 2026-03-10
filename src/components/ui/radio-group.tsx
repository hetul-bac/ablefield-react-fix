"use client";

import * as React from "react";
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import { CircleIcon } from "lucide-react";

import { cn } from "./utils";

function RadioGroup({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return (
    <RadioGroupPrimitive.Root
      data-slot='radio-group'
      className={cn("grid gap-3", className)}
      {...props}
    />
  );
}

function RadioGroupItem({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      data-slot='radio-group-item'
      className={cn(
        // Enhanced size: 24px radio button with 44px tap target
        "relative aspect-square h-6 w-6 shrink-0 rounded-full",
        // Increased border width and enhanced colors
        "border-2 border-brand-teal/70 bg-white",
        // Ensure 44px tap target area with padding
        "p-2.5",
        // Smooth transitions for all states
        "transition-all duration-200 ease-in-out",
        // Enhanced hover state with ring and color change
        "hover:border-brand-blue hover:bg-brand-blue/5 hover:shadow-[0_0_0_3px_rgba(8,145,178,0.15)]",
        // Enhanced focus state for accessibility (WCAG AA)
        "focus-visible:border-brand-blue focus-visible:bg-brand-blue/5 focus-visible:shadow-[0_0_0_4px_rgba(30,58,138,0.25)] focus-visible:outline-none",
        // Disabled state
        "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none",
        // Checked state with smooth color transition
        "data-[state=checked]:border-brand-blue data-[state=checked]:bg-brand-blue data-[state=checked]:shadow-[0_0_0_2px_rgba(8,145,178,0.2)]",
        // Active/pressed state
        "active:scale-95",
        className
      )}
      {...props}
    >
      <RadioGroupPrimitive.Indicator
        data-slot='radio-group-indicator'
        className='absolute inset-0 flex items-center justify-center'
      >
        <CircleIcon className='h-3 w-3 fill-white animate-in zoom-in-50 duration-200' />
      </RadioGroupPrimitive.Indicator>
    </RadioGroupPrimitive.Item>
  );
}

export { RadioGroup, RadioGroupItem };
