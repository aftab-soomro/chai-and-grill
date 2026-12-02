import Link from "next/link";
import Logo from "@/components/Logo";
import { buildWhatsAppLink, formatPrice } from "@/lib/utils";
import { ChatIcon, ClockIcon, PhoneIcon } from "@/components/icons";

export default function SiteFooter({ settings }) {
  return (
    <footer className="mt-20 bg-chai-950 text-cream-200">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <Logo inverted size={56} />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream-300">
            Kadak chai, coal-fired BBQ and karahi made fresh to order. Now online — no more waiting for a
            WhatsApp reply to confirm your order.
          </p>
          <p className="mt-4 text-sm text-cream-300">
            Delivery {formatPrice(settings.deliveryCharge)} · Free over {formatPrice(settings.freeDeliveryAbove)}
          </p>
        </div>
        <div>
          <h2 className="text-sm font-bold tracking-wider text-cream-50 uppercase">Visit &amp; contact</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-center gap-2">
              <ClockIcon className="h-4 w-4 text-grill-400" />
              {settings.openingHours}
            </li>
            <li>
              <a href={`tel:${settings.phone}`} className="flex items-center gap-2 hover:text-cream-50">
                <PhoneIcon className="h-4 w-4 text-grill-400" />
                {settings.phone}
              </a>
            </li>
            <li>
              <a
                href={buildWhatsAppLink(settings.whatsappNumber, `Assalam-o-Alaikum ${settings.restaurantName}!`)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-cream-50"
              >
                <ChatIcon className="h-4 w-4 text-grill-400" />
                WhatsApp us
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold tracking-wider text-cream-50 uppercase">Order</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li><Link href="/menu" className="hover:text-cream-50">Full menu</Link></li>
            <li><Link href="/menu?category=deals" className="hover:text-cream-50">Deals</Link></li>
            <li><Link href="/orders" className="hover:text-cream-50">Track my orders</Link></li>
            <li><Link href="/cart" className="hover:text-cream-50">My cart</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-chai-800">
        <p className="container-page py-5 text-xs text-cream-300">
          © {new Date().getFullYear()} {settings.restaurantName}. Prices in PKR, inclusive of taxes.
        </p>
      </div>
    </footer>
  );
}
