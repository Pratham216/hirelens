import { cn } from "@hirelens/client-utils/cn";
import { Range, Root, Thumb, Track } from "@radix-ui/react-slider";
import type { ComponentPropsWithoutRef, ReactNode, Ref } from "react";

type SliderRootProps = ComponentPropsWithoutRef<typeof Root>;

function SliderRoot({
  className,
  ref,
  ...props
}: SliderRootProps & { ref?: Ref<HTMLDivElement> }) {
  return (
    <Root
      className={cn(
        "relative flex w-full touch-none select-none items-center",
        className
      )}
      ref={ref}
      {...props}
    />
  );
}

export function SliderTrack({
  className,
  ref,
  ...props
}: ComponentPropsWithoutRef<typeof Track> & {
  ref?: Ref<HTMLDivElement>;
}) {
  return (
    <Track
      className={cn(
        "relative h-2 w-full grow overflow-hidden rounded-full bg-surface-muted",
        className
      )}
      ref={ref}
      {...props}
    />
  );
}

export function SliderRange({
  className,
  ref,
  ...props
}: ComponentPropsWithoutRef<typeof Range> & {
  ref?: Ref<HTMLDivElement>;
}) {
  return (
    <Range
      className={cn("absolute h-full bg-brand-500", className)}
      ref={ref}
      {...props}
    />
  );
}

export function SliderThumb({
  className,
  ref,
  ...props
}: ComponentPropsWithoutRef<typeof Thumb> & {
  ref?: Ref<HTMLButtonElement>;
}) {
  return (
    <Thumb
      className={cn(
        "block h-4 w-4 rounded-full border border-border bg-surface shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props}
    />
  );
}

export function Slider({
  className,
  children,
  ref,
  ...props
}: SliderRootProps & { children?: ReactNode; ref?: Ref<HTMLDivElement> }) {
  return (
    <SliderRoot className={className} ref={ref} {...props}>
      {children ?? (
        <>
          <SliderTrack>
            <SliderRange />
          </SliderTrack>
          <SliderThumb />
        </>
      )}
    </SliderRoot>
  );
}
