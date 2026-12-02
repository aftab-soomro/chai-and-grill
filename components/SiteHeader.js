import Link from "next/link";
import Logo from "@/components/Logo";
import HeaderNav from "@/components/HeaderNav";

// Server component: receives the user + settings loaded by the root layout.
export default function SiteHeader({ user, settings }) {
  return (
    <header className="sticky top-0 z-40 border-b border-chai-100/80 bg-cream-100/90 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" className="shrink-0 rounded-xl" aria-label="Chai & Grill — home">
          <Logo />
        </Link>
        <HeaderNav user={user} isOpen={settings.isOpen} />
      </div>
    </header>
  );
}
