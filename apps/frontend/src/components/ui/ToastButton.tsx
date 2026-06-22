"use client";

import { Button, type ButtonProps } from "./Button";
import { useToast } from "./Toast";

/**
 * A button that fires a toast on click — for mock-only actions that have no real
 * backend in P3 (add bank account, sign out everywhere, contact support…).
 */
export function ToastButton({
  message,
  tone = "info",
  children,
  ...rest
}: ButtonProps & { message: string; tone?: "success" | "error" | "info" }) {
  const toast = useToast();
  return (
    <Button {...rest} onClick={() => toast.show(message, tone)}>
      {children}
    </Button>
  );
}
