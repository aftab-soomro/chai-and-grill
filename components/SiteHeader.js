import Link from "next/link";
import Logo from "@/components/Logo";
import HeaderNav from "@/components/HeaderNav";
import HeaderShell from "@/components/HeaderShell";

// Server component: receives the user + settings loaded by the root layout.
export default function SiteHeader({ user, settings }) {
  return (
    <HeaderShell>
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" className="shrink-0 rounded-xl transition-transform hover:scale-[1.02]" aria-label="Chai & Grill — home">
          <Logo />
        </Link>
        <HeaderNav user={user} isOpen={settings.isOpen} />
      </div>
    </HeaderShell>
  );
}
