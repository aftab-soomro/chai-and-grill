import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import MobileCartBar from "@/components/MobileCartBar";
import Ripple from "@/components/fx/Ripple";
import ScrollChrome from "@/components/fx/ScrollChrome";
import { getCurrentUser } from "@/lib/auth";
import { DEFAULT_SETTINGS, getSettings } from "@/lib/settings";

const body = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const heading = Fraunces({ subsets: ["latin"], variable: "--font-heading", display: "swap" });

// Every page depends on the logged-in user and live data, so never pre-render at build time.
export const dynamic = "force-dynamic";

function appUrl() {
  try {
    return new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000");
  } catch {
    return new URL("http://localhost:3000");
  }
}

export const metadata = {
  metadataBase: appUrl(),
  title: {
    default: "Chai & Grill — Order chai, BBQ & karahi online",
    template: "%s · Chai & Grill",
  },
  description:
    "Order kadak chai, coal-fired BBQ, karahi, rolls and burgers online from Chai & Grill. Cash on delivery or online payment, with live order tracking.",
};

export const viewport = {
  themeColor: "#2c1b12",
};

// Load the user and restaurant settings once for the header, footer and cart.
// If the database is unreachable we still render the page shell with defaults.
async function loadShellData() {
  try {
    const [user, settings] = await Promise.all([getCurrentUser(), getSettings()]);
    return { user, settings };
  } catch (error) {
    console.error("Layout data failed to load:", error.message);
    return { user: null, settings: DEFAULT_SETTINGS };
  }
}

export default async function RootLayout({ children }) {
  const { user, settings } = await loadShellData();

  return (
    // suppressHydrationWarning: the tiny script below adds a "js" class to <html> before React loads
    // (scroll-reveal animations only hide content when JavaScript is actually running).
    <html lang="en" className={`${body.variable} ${heading.variable}`} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col font-sans">
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        {/* Slowly drifting golden light behind every page — the glass panels blur this */}
        <div className="aurora" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <ScrollChrome />
        <Ripple />
        <a
          href="#main"
          className="sr-only z-50 rounded-full bg-chai-900 px-4 py-2 text-cream-50 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <Providers user={user}>
          <SiteHeader user={user} settings={settings} />
          <div className="flex-1">{children}</div>
          <SiteFooter settings={settings} />
          <MobileCartBar />
        </Providers>
      </body>
    </html>
  );
}
