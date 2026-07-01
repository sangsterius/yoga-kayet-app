"use client";

import { useActionState } from "react";

import { login, type LoginState } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: LoginState = {};

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(login, initialState);

  return (
    <div className="flex flex-1 items-center justify-center px-4">
      <form action={formAction} className="flex w-full max-w-sm flex-col gap-4 rounded-lg border p-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-lg font-semibold">Yoga-Kayet</h1>
          <p className="text-muted-foreground text-sm">Zaloguj się, aby kontynuować.</p>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="password">Hasło</Label>
          <Input id="password" name="password" type="password" autoFocus required autoComplete="current-password" />
        </div>
        {state?.error && <p className="text-destructive text-sm">{state.error}</p>}
        <Button type="submit" disabled={pending}>
          {pending ? "Logowanie…" : "Zaloguj"}
        </Button>
      </form>
    </div>
  );
}
