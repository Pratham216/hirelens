import { cn } from "@hirelens/client-utils/cn";
import { Content, List, Root, Trigger } from "@radix-ui/react-tabs";
import type { ComponentPropsWithoutRef } from "react";

export const Tabs = Root;

export type TabsListProps = ComponentPropsWithoutRef<typeof List> & {
  variant?:
    | "scrollable"
    | "compact"
    | "pill"
    | "billing"
    | "underline"
    | "career"
    | "segmented"
    | "nav";
};

export function TabsList({
  className,
  variant = "scrollable",
  ...props
}: TabsListProps) {
  return (
    <List
      className={cn(
        variant === "scrollable" &&
          "inline-flex w-full items-center gap-1 overflow-x-auto rounded-xl border border-border bg-surface p-1",
        variant === "compact" &&
          "inline-flex items-center justify-center rounded-xl bg-surface-muted p-1 text-fg-muted",
        variant === "pill" &&
          "inline-flex w-full rounded-full border border-border bg-white p-1 shadow-xs",
        variant === "billing" &&
          "inline-flex w-full gap-1 rounded-xl border border-border bg-white p-1",
        variant === "underline" &&
          "flex border-border border-b bg-gradient-to-r from-surface-muted to-white",
        variant === "career" &&
          "tabs-scroll-hidden flex items-end gap-1 overflow-x-auto overflow-y-hidden whitespace-nowrap rounded-none border-0 border-brand-200/60 border-b bg-transparent p-0",
        variant === "segmented" &&
          "flex items-center justify-between rounded-lg border border-border bg-transparent p-2 font-normal text-xs",
        variant === "nav" &&
          "inline-flex w-fit max-w-full items-center gap-1 rounded-md border border-border bg-white p-1 shadow",
        className
      )}
      {...props}
    />
  );
}

export type TabsTriggerProps = ComponentPropsWithoutRef<typeof Trigger> & {
  variant?:
    | "scrollable"
    | "compact"
    | "pill"
    | "billing"
    | "underline"
    | "underlineLg"
    | "career"
    | "segmented"
    | "nav";
};

export function TabsTrigger({
  className,
  variant = "scrollable",
  ...props
}: TabsTriggerProps) {
  return (
    <Trigger
      className={cn(
        "inline-flex items-center justify-center whitespace-nowrap font-semibold text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-brand-500 data-[state=active]:text-white",
        variant === "scrollable" && "rounded-full px-3 py-1.5 text-fg-muted",
        variant === "compact" &&
          "rounded-md px-3 py-1.5 font-medium text-fg-muted",
        variant === "pill" &&
          "flex-1 rounded-full px-4 py-2.5 text-center font-medium text-sm transition duration-200 ease-in-out hover:text-fg data-[state=active]:bg-brand-500 data-[state=inactive]:bg-transparent data-[state=active]:font-semibold data-[state=active]:text-white data-[state=inactive]:text-fg-muted data-[state=active]:shadow-md",
        variant === "billing" &&
          "flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 font-medium text-sm outline-none transition duration-200 focus-visible:ring-2 focus-visible:ring-signal-500 focus-visible:ring-offset-2 data-[state=active]:bg-brand-500 data-[state=active]:text-white data-[state=inactive]:text-fg-muted data-[state=inactive]:hover:bg-surface-muted data-[state=inactive]:hover:text-fg",
        variant === "underline" &&
          "group relative border-transparent border-b-2 px-6 py-3.5 text-fg text-sm transition duration-300 ease-in-out hover:bg-surface-muted/50 hover:text-fg focus:outline-none focus:ring-2 focus:ring-brand-200/20 focus:ring-offset-2 data-[state=active]:border-brand-200 data-[state=active]:font-semibold data-[state=active]:text-fg",
        variant === "underlineLg" &&
          "group relative border-transparent border-b-2 px-6 py-3.5 text-base text-fg transition duration-300 ease-in-out hover:bg-surface-muted/50 hover:text-fg focus:outline-none focus:ring-2 focus:ring-brand-200/20 focus:ring-offset-2 data-[state=active]:border-brand-200 data-[state=active]:font-semibold data-[state=active]:text-fg",
        variant === "career" &&
          "group relative -mb-px flex shrink-0 cursor-pointer select-none items-center justify-center rounded-none border-transparent border-x border-t px-5 py-2 font-medium text-fg-muted text-sm transition-colors duration-300 hover:text-brand-600 focus:outline-none focus-visible:outline-none focus-visible:ring-0 active:outline-none data-[state=active]:bg-transparent data-[state=active]:text-inherit data-[state=active]:shadow-none",
        variant === "segmented" &&
          "flex w-1/2 cursor-pointer items-center justify-center gap-2 rounded border-none bg-transparent p-2 font-normal text-fg text-xs",
        variant === "nav" &&
          "shrink-0 cursor-pointer rounded px-2 py-1.5 text-center font-medium text-xs transition hover:bg-brand-100 hover:text-fg data-[state=active]:bg-brand-500 data-[state=inactive]:bg-transparent data-[state=active]:font-semibold data-[state=active]:text-white data-[state=inactive]:text-fg-muted data-[state=active]:shadow-md sm:px-3 sm:py-2 sm:text-sm",
        className
      )}
      {...props}
    />
  );
}

export type TabsContentProps = ComponentPropsWithoutRef<typeof Content> & {
  variant?: "padded" | "flush";
};

export function TabsContent({
  className,
  variant,
  ...props
}: TabsContentProps) {
  return (
    <Content
      className={cn(
        "mt-3 outline-none",
        variant === "padded" && "mt-0 p-6",
        variant === "flush" && "mt-2 p-0",
        className
      )}
      {...props}
    />
  );
}
