import Image from "next/image";

// Two-panel layout shared by the login and sign-up pages.
export default function AuthShell({ title, subtitle, children }) {
  return (
    <main id="main" className="container-page py-8 sm:py-14">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2rem] bg-white shadow-lift lg:grid-cols-[1.05fr_1fr]">
        <div className="relative hidden min-h-[560px] lg:block">
          <Image
            src="https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1000&q=80"
            alt="A BBQ platter with kebabs, grilled chicken and dips"
            fill
            sizes="(min-width: 1024px) 520px, 0px"
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-linear-to-t from-chai-950/90 via-chai-950/35 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-10 text-cream-50">
            <p className="font-display text-3xl leading-tight font-semibold">Kadak chai. Smoky BBQ. Hot at your door.</p>
            <p className="mt-3 text-sm text-cream-200">
              Save your address, reorder favourites in one tap and track every order live.
            </p>
          </div>
        </div>
        <div className="p-6 sm:p-10 lg:p-12">
          <h1 className="font-display text-3xl font-semibold text-chai-900">{title}</h1>
          <p className="mt-2 text-sm text-chai-600">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </main>
  );
}
