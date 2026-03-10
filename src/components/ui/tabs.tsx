"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";

import { cn } from "./utils";

function Tabs({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  );
}

function TabsList({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(
        "bg-muted text-muted-foreground inline-flex h-[38px] w-fit items-center justify-center rounded-full p-[2px]",
        className,
      )}
      {...props}
    />
  );
}

function TabsTrigger({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "data-[state=active]:bg-card dark:data-[state=active]:text-foreground focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:outline-ring dark:data-[state=active]:border-input dark:data-[state=active]:bg-input/30 text-foreground dark:text-muted-foreground inline-flex h-[32px] w-auto items-center justify-center gap-1.5 rounded-full border border-transparent px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-[color,box-shadow] focus-visible:ring-[3px] focus-visible:outline-1 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_[data-badge]]:bg-white [&_[data-badge]]:text-gray-700 [&_[data-badge]]:border-gray-200 data-[state=active]:[&_[data-badge]]:bg-brand-teal data-[state=active]:[&_[data-badge]]:text-white data-[state=active]:[&_[data-badge]]:border-brand-teal dark:[&_[data-badge]]:bg-white dark:[&_[data-badge]]:text-gray-700 dark:data-[state=active]:[&_[data-badge]]:bg-brand-teal dark:data-[state=active]:[&_[data-badge]]:text-white high-contrast:data-[state=active]:!bg-primary high-contrast:data-[state=active]:!text-primary-foreground high-contrast:data-[state=active]:!border-primary high-contrast:hover:!bg-accent high-contrast:hover:!text-accent-foreground high-contrast:dark:data-[state=active]:!bg-primary high-contrast:dark:data-[state=active]:!text-primary-foreground",
        className,
      )}
      {...props}
    />
  );
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn("flex-1 w-full outline-none", className)}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent };