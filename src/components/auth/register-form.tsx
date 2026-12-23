"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { registerAction, type AuthActionState } from "@/lib/auth/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: AuthActionState = {};

export function RegisterForm({ nextPath }: { nextPath: string }) {
  const [state, formAction, pending] = useActionState(registerAction, initialState);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const fieldErrors = state.fieldErrors;

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="next" value={nextPath} />
      <div aria-live="polite" className="min-h-5">
        {state.formError && <p role="alert" className="text-sm text-destructive">{state.formError}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="register-name">Name</Label>
        <Input
          id="register-name"
          name="name"
          type="text"
          required
          minLength={2}
          maxLength={60}
          autoComplete="name"
          aria-invalid={Boolean(fieldErrors?.name)}
          aria-describedby={fieldErrors?.name ? "register-name-error" : undefined}
        />
        {fieldErrors?.name && <p id="register-name-error" className="text-sm text-destructive">{fieldErrors.name}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="register-email">Email</Label>
        <Input
          id="register-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          autoCapitalize="none"
          aria-invalid={Boolean(fieldErrors?.email)}
          aria-describedby={fieldErrors?.email ? "register-email-error" : undefined}
        />
        {fieldErrors?.email && <p id="register-email-error" className="text-sm text-destructive">{fieldErrors.email}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="register-role">Account type</Label>
        <select
          id="register-role"
          name="role"
          defaultValue="BUYER"
          aria-invalid={Boolean(fieldErrors?.role)}
          aria-describedby={fieldErrors?.role ? "register-role-error" : undefined}
          className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <option value="BUYER">Buyer</option>
          <option value="VENDOR">Vendor</option>
        </select>
        {fieldErrors?.role && <p id="register-role-error" className="text-sm text-destructive">{fieldErrors.role}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="register-password">Password</Label>
        <div className="flex gap-2">
          <Input
            id="register-password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            minLength={8}
            autoComplete="new-password"
            aria-invalid={Boolean(fieldErrors?.password)}
            aria-describedby={fieldErrors?.password ? "register-password-error" : undefined}
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowPassword((visible) => !visible)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
          >
            {showPassword ? "Hide" : "Show"}
          </Button>
        </div>
        {fieldErrors?.password && <p id="register-password-error" className="text-sm text-destructive">{fieldErrors.password}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="register-confirm-password">Confirm password</Label>
        <div className="flex gap-2">
          <Input
            id="register-confirm-password"
            name="confirmPassword"
            type={showConfirmPassword ? "text" : "password"}
            required
            autoComplete="new-password"
            aria-invalid={Boolean(fieldErrors?.confirmPassword)}
            aria-describedby={fieldErrors?.confirmPassword ? "register-confirm-password-error" : undefined}
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowConfirmPassword((visible) => !visible)}
            aria-label={showConfirmPassword ? "Hide confirmation" : "Show confirmation"}
            aria-pressed={showConfirmPassword}
          >
            {showConfirmPassword ? "Hide" : "Show"}
          </Button>
        </div>
        {fieldErrors?.confirmPassword && <p id="register-confirm-password-error" className="text-sm text-destructive">{fieldErrors.confirmPassword}</p>}
      </div>
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Creating account…" : "Create account"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-foreground underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
