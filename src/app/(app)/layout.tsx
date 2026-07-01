import Link from "next/link";

import { verifySession } from "@/lib/dal";
import { logout } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";

const NAV_LINKS = [
  { href: "/", label: "Start" },
  { href: "/groups", label: "Grupy" },
  { href: "/members", label: "Członkowie" },
  { href: "/month-setup", label: "Rozliczenie miesiąca" },
  { href: "/payments", label: "Płatności" },
  { href: "/absences", label: "Nieobecności" },
  { href: "/waiting-list", label: "Lista rezerwowa" },
];

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  // Authoritative check, close to the data this layout gates access to.
  // proxy.ts already performs an optimistic redirect on every request; this
  // call is the secure check per the Next.js auth guide's two-layer pattern.
  await verifySession();

  return (
    <div className="flex min-h-full flex-col">
      <header className="border-b">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <nav className="flex flex-wrap items-center gap-4 text-sm">
            {NAV_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="text-muted-foreground hover:text-foreground">
                {link.label}
              </Link>
            ))}
          </nav>
          <form action={logout}>
            <Button type="submit" variant="ghost" size="sm">
              Wyloguj
            </Button>
          </form>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">{children}</main>
    </div>
  );
}
