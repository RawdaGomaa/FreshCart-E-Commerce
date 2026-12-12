
import type { Metadata } from 'next';
import './globals.css';

import { StoreProvider } from '@/components/StoreContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Toaster } from 'react-hot-toast';

import {
  Truck,
  RotateCcw,
  ShieldCheck,
  Headset,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'FreshCart | Shop Smarter, Live Fresher',
  description: 'Browse categories, brands and products with FreshCart',
};

function ServiceBenefits() {
  const services = [
    {
      icon: Truck,
      title: 'Free Shipping',
      description: 'On orders over 500 EGP',
    },
    {
      icon: RotateCcw,
      title: 'Easy Returns',
      description: '14-day return policy',
    },
    {
      icon: ShieldCheck,
      title: 'Secure Payment',
      description: '100% secure checkout',
    },
    {
      icon: Headset,
      title: '24/7 Support',
      description: 'Contact us anytime',
    },
  ];

  return (
    <section className="w-full shrink-0 border-y border-[#e1f2e8] bg-[#effcf5]">

      <div className="mx-auto grid w-full max-w-[1240px] grid-cols-2 items-center gap-x-4 gap-y-2 px-5 py-2.5 sm:px-7 sm:py-3 lg:grid-cols-4 lg:gap-6 lg:px-8">

        {services.map(({ icon: Icon, title, description }) => (
          <div
            key={title}
            className="flex min-w-0 items-center gap-3"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#dcf8e9] text-[#12a35a]">
              <Icon size={20} strokeWidth={2} />
            </div>

            <div className="min-w-0">
              <h3 className="text-sm font-bold leading-5 text-[#172b22]">
                {title}
              </h3>

              <p className="mt-0.5 text-xs leading-4 text-[#829188]">
                {description}
              </p>
            </div>
          </div>
        ))}

      </div>
    </section>
  );
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">

        <StoreProvider>

          <Header />

          <main className="min-h-0 flex-1">
            {children}
          </main>

          <ServiceBenefits />

          <Footer />

          <Toaster position="top-right" />

        </StoreProvider>

      </body>
    </html>
  );
}
