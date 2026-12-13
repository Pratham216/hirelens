import { cn } from "@hirelens/client-utils/cn";
import { cva } from "class-variance-authority";
import type React from "react";
import { type Accept, type FileRejection, useDropzone } from "react-dropzone";
import { HiddenInput } from "./hidden-input";

export interface DropzoneRenderState {
  isDragActive: boolean;
}

export interface DropzoneProps {
  accept?: Accept;
  multiple?: boolean;
  maxFiles?: number;
  disabled?: boolean;
  onFiles: (files: File[]) => void;
  onRejected?: (rejections: FileRejection[]) => void;
  className?: string;
  inputName?: string;
  children: React.ReactNode | ((state: DropzoneRenderState) => React.ReactNode);
}

export function Dropzone({
  accept,
  multiple = false,
  maxFiles,
  disabled = false,
  onFiles,
  onRejected,
  className,
  inputName,
  children,
}: DropzoneProps) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept,
    multiple,
    maxFiles,
    disabled,
    onDrop: (acceptedFiles: File[], rejections: FileRejection[]) => {
      if (acceptedFiles.length > 0) {
        onFiles(acceptedFiles);
      }
      if (rejections.length > 0) {
        onRejected?.(rejections);
      }
    },
  });

  return (
    <div {...getRootProps({ className })}>
      <input {...getInputProps({ name: inputName })} />
      {typeof children === "function" ? children({ isDragActive }) : children}
    </div>
  );
}

export interface FileDropzoneProps {
  id: string;
  accept?: string;
  disabled?: boolean;
  multiple?: boolean;
  className?: string;
  variant?: "resume" | "selector";
  state?: "default" | "active" | "disabled" | "error" | "filled";
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  inputRef?: React.Ref<HTMLInputElement>;
  inputProps?: Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    | "id"
    | "type"
    | "accept"
    | "disabled"
    | "multiple"
    | "onChange"
    | "className"
  >;
  children: React.ReactNode;
}

const fileDropzoneVariants = cva("cursor-pointer", {
  variants: {
    variant: {
      resume:
        "rounded-lg border-2 border-border-strong border-dashed bg-brand-100 transition-colors duration-300 focus-within:outline-2 focus-within:outline-brand-600 focus-within:outline-offset-2 hover:bg-brand-100",
      selector:
        "rounded-lg border-2 border-border border-dashed bg-surface-muted p-4 transition-colors focus-within:outline-2 focus-within:outline-brand-600 focus-within:outline-offset-2 hover:bg-surface-muted",
    },
    state: {
      default: "",
      active: "border-brand-500 border-solid bg-brand-50 shadow-lg",
      disabled: "cursor-not-allowed bg-surface-muted",
      error: "border-danger-500 border-solid",
      filled: "border-info-500 border-solid bg-surface-muted",
    },
  },
  defaultVariants: {
    variant: "resume",
    state: "default",
  },
});

export function FileDropzone({
  id,
  accept,
  disabled = false,
  multiple = false,
  className,
  variant = "resume",
  state = "default",
  onFileChange,
  inputRef,
  inputProps,
  children,
}: FileDropzoneProps) {
  const resolvedState = disabled ? "disabled" : state;
  return (
    <label
      className={cn(
        fileDropzoneVariants({ variant, state: resolvedState }),
        disabled && "cursor-not-allowed",
        className
      )}
      htmlFor={id}
    >
      <span className="flex flex-col items-center justify-center">
        {children}
      </span>
      <HiddenInput
        accept={accept}
        disabled={disabled}
        id={id}
        intent="label"
        multiple={multiple}
        onChange={onFileChange}
        ref={inputRef}
        {...inputProps}
      />
    </label>
  );
}
