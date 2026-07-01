"use server";

import { timingSafeEqual } from "node:crypto";
import { redirect } from "next/navigation";

import { createSession, deleteSession } from "@/lib/session";

export interface LoginState {
  error?: string;
}

function passwordMatches(candidate: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) throw new Error("ADMIN_PASSWORD env var is not set");

  const candidateBuf = Buffer.from(candidate);
  const expectedBuf = Buffer.from(expected);
  // Lengths must match for timingSafeEqual; differing length is itself not
  // secret (password length isn't sensitive for a single shared passphrase).
  if (candidateBuf.length !== expectedBuf.length) return false;
  return timingSafeEqual(candidateBuf, expectedBuf);
}

export async function login(_prevState: LoginState, formData: FormData): Promise<LoginState> {
  const password = formData.get("password");
  if (typeof password !== "string" || password.length === 0) {
    return { error: "Podaj hasło." };
  }

  if (!passwordMatches(password)) {
    return { error: "Nieprawidłowe hasło." };
  }

  await createSession();
  redirect("/");
}

export async function logout(): Promise<void> {
  await deleteSession();
  redirect("/login");
}
