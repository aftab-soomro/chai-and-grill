import Link from "next/link";
import Logo from "@/components/Logo";
import { buildWhatsAppLink, formatPrice } from "@/lib/utils";
import { ChatIcon, ClockIcon, MapPinIcon, PhoneIcon } from "@/components/icons";

export default function SiteFooter({ settings }) {
  return (
    <footer className="mt-20 border-t-4 border-grill-500 bg-chai-950 text-cream-200">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo inverted size={56} />
          {settings.tagline && <p className="mt-4 font-display text-lg text-grill-400 italic">{settings.tagline}</p>}
          <p className="mt-2 text-sm leading-relaxed text-cream-300">
            Near, far, wherever you are — we are delivering! Pizza, kadak chai, BBQ and karahi, made fresh to order.
          </p>
          <p className="mt-4 text-sm text-cream-300">
            Delivery {formatPrice(settings.deliveryCharge)} · Free over {formatPrice(settings.freeDeliveryAbove)}
          </p>
        </div>

        {settings.branches.length > 0 && (
          <div className="lg:col-span-2">
            <h2 className="text-sm font-bold tracking-wider text-white uppercase">Our branches in Sukkur</h2>
            <ul className="mt-4 grid gap-5 sm:grid-cols-2">
              {settings.branches.map((branch) => (
                <li key={branch.name} className="text-sm">
                  <p className="font-bold text-grill-400">{branch.name}</p>
                  <p className="mt-1 flex gap-2">
                    <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-grill-400" />
                    {branch.address}
                  </p>
                  {branch.phones.map((phone) => (
                    <a key={phone} href={`tel:${phone.replace(/\D/g, "")}`} className="mt-1 flex items-center gap-2 hover:text-white">
                      <PhoneIcon className="h-4 w-4 text-grill-400" />
                      {phone}
                    </a>
                  ))}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div>
          <h2 className="text-sm font-bold tracking-wider text-white uppercase">Order</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-center gap-2">
              <ClockIcon className="h-4 w-4 text-grill-400" />
              {settings.openingHours}
            </li>
            <li>
              <a
                href={buildWhatsAppLink(settings.whatsappNumber, `Assalam-o-Alaikum ${settings.restaurantName}!`)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-white"
              >
                <ChatIcon className="h-4 w-4 text-grill-400" />
                WhatsApp us
              </a>
            </li>
            <li><Link href="/menu" className="hover:text-white">Full menu</Link></li>
            <li><Link href="/menu?category=pizza" className="hover:text-white">Pizza</Link></li>
            <li><Link href="/menu?category=deals" className="hover:text-white">Deals</Link></li>
            <li><Link href="/orders" className="hover:text-white">Track my orders</Link></li>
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
