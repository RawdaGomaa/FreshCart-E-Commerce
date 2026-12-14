
'use client';

import { useState, type FormEvent } from 'react';
import HeroCarousel from '@/components/HeroCarousel';
import Link from 'next/link';

import {
  ArrowRight,
  Apple,
  Play,
  Mail,
  CheckCircle2,
  Leaf,
  PackageCheck,
  Tag,
  Truck,
  ShieldCheck,
  RotateCcw,
  Headset,
} from 'lucide-react';

import ProductsGrid from '@/components/ProductsGrid';
import CategoryStrip from '@/components/CategoryStrip';

const homeBenefits = [
  {
    Icon: Truck,
    title: 'Free Shipping',
    description: 'On orders over 500 EGP',
    iconClass: 'bg-[#eef5ff] text-[#3b82f6]',
  },
  {
    Icon: ShieldCheck,
    title: 'Secure Payment',
    description: '100% secure transactions',
    iconClass: 'bg-[#e9fbf3] text-[#10b981]',
  },
  {
    Icon: RotateCcw,
    title: 'Easy Returns',
    description: '14-day return policy',
    iconClass: 'bg-[#fff4e9] text-[#f97316]',
  },
  {
    Icon: Headset,
    title: '24/7 Support',
    description: 'Dedicated support team',
    iconClass: 'bg-[#f5edff] text-[#a855f7]',
  },
];

const newsletterPerks = [
  {
    Icon: Leaf,
    title: 'Fresh Picks Weekly',
  },
  {
    Icon: PackageCheck,
    title: 'Free Delivery Codes',
  },
  {
    Icon: Tag,
    title: 'Members-Only Deals',
  },
];

export default function Home() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  function handleSubscribe(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!email.trim()) {
      setMessage('Please enter your email address.');
      return;
    }

    setMessage(
      'Your email is valid! Newsletter registration will be available soon.'
    );
  }

  return (
    <>
      {/* Hero Section */}
      <HeroCarousel />

      {/* Home Service Benefits */}
      <section className="w-full bg-[#f8fafc] py-4 sm:py-5">
        <div className="wrap grid grid-cols-1 gap-3 px-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
          {homeBenefits.map(({ Icon, title, description, iconClass }) => (
            <div
              key={title}
              className="flex min-h-[62px] min-w-0 items-center gap-3 rounded-xl border border-[#edf0f2] bg-white px-4 py-3 shadow-[0_2px_8px_rgba(15,23,42,0.04)]"
            >
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${iconClass}`}>
                <Icon size={18} strokeWidth={2.2} />
              </div>

              <div className="min-w-0">
                <h3 className="text-sm font-bold leading-5 text-[#263238]">
                  {title}
                </h3>

                <p className="mt-0.5 text-xs leading-5 text-[#7b8790]">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="wrap py-12">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <h2 className="section-title">
            Shop By{' '}
            <span className="text-[#0da86a]">Category</span>
          </h2>

          <Link
            className="inline-flex items-center gap-1 text-sm font-bold text-[#0caa65] hover:text-green-700"
            href="/categories"
          >
            View All Categories
            <ArrowRight size={14} />
          </Link>
        </div>

        <CategoryStrip />
      </section>

      {/* Promotional Banners */}
      <section className="wrap grid gap-5 py-7 md:grid-cols-2">
        <div className="relative min-h-48 overflow-hidden rounded-2xl bg-[linear-gradient(130deg,#08bb80,#00805c)] p-7 text-white">
          <span className="rounded-full bg-white/20 px-3 py-1 text-sm font-medium">
            Deal of the Day
          </span>

          <h3 className="mt-3 text-2xl font-extrabold">
            Fresh Organic Fruits
          </h3>

          <p className="mt-1 text-base leading-6 text-white/90">
            Get up to 40% off on selected organic fruits
          </p>

          <p className="mt-3 text-3xl font-extrabold">
            40% OFF
          </p>

          <Link
            href="/products"
            className="mt-4 inline-flex rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#008c5e] transition hover:bg-green-50"
          >
            Shop Now →
          </Link>

          <div className="absolute -right-12 -top-10 h-40 w-40 rounded-full bg-white/10" />
        </div>

        <div className="relative min-h-48 overflow-hidden rounded-2xl bg-[linear-gradient(115deg,#ff9420,#ff2865)] p-7 text-white">
          <span className="rounded-full bg-white/20 px-3 py-1 text-sm font-medium">
            New Arrivals
          </span>

          <h3 className="mt-3 text-2xl font-extrabold">
            Exotic Vegetables
          </h3>

          <p className="mt-1 text-base leading-6 text-white/90">
            Discover our newest collection of premium vegetables
          </p>

          <p className="mt-3 text-3xl font-extrabold">
            25% OFF
          </p>

          <Link
            href="/products"
            className="mt-4 inline-flex rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#f26a26] transition hover:bg-orange-50"
          >
            Explore Now →
          </Link>

          <div className="absolute -right-12 -top-10 h-40 w-40 rounded-full bg-white/10" />
        </div>
      </section>

      {/* Featured Products */}
      <section className="wrap py-12">
        <h2 className="section-title mb-7">
          Featured{' '}
          <span className="text-[#0da86a]">Products</span>
        </h2>

        <ProductsGrid featured />
      </section>

      {/* Newsletter & Mobile App */}
      <section className="wrap py-10 sm:py-12">
        <div className="relative grid items-center gap-8 overflow-hidden rounded-[30px] border border-white bg-[linear-gradient(115deg,#f0fff8_0%,#ffffff_48%,#fff4f6_100%)] px-5 py-7 shadow-[0_15px_45px_rgba(15,100,65,0.07)] sm:px-8 sm:py-9 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.85fr)] lg:gap-8 lg:px-10 lg:py-10 xl:px-10">

          {/* Newsletter */}
          <div className="min-w-0">

            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#08bb80] to-[#009b68] text-white shadow-[0_5px_14px_rgba(0,166,107,0.25)]">
                <Mail size={20} />
              </div>

              <div>
                <h3 className="text-xs font-extrabold tracking-wide text-[#05a46b]">
                  NEWSLETTER
                </h3>

                <p className="mt-0.5 text-xs font-medium text-[#89958e]">
                  50,000+ subscribers
                </p>
              </div>
            </div>

            <h2 className="mt-5 text-[26px] font-extrabold leading-tight tracking-tight text-[#17251f] sm:text-[30px] lg:text-[30px] xl:text-[32px]">
              Get the Freshest Updates{' '}
              <span className="text-[#00a76b]">
                Delivered Free
              </span>
            </h2>

            <p className="mt-3 text-base leading-7 text-[#77837c]">
              Weekly recipes, seasonal offers & exclusive member perks.
            </p>

            {/* Newsletter Perks */}
            <div className="mt-4 flex flex-wrap gap-2">
              {newsletterPerks.map(({ Icon, title }) => (
                <div
                  key={title}
                  className="inline-flex items-center gap-2 rounded-full border border-[#dcefe5] bg-white/80 px-3 py-2 text-xs font-medium text-[#34483d] shadow-[0_2px_6px_rgba(0,0,0,0.03)] sm:text-xs"
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#e1f9ec] text-[#08a66b]">
                    <Icon size={12} />
                  </span>

                  {title}
                </div>
              ))}
            </div>

            {/* Email Form */}
            <form
              onSubmit={handleSubscribe}
              className="mt-5 flex w-full max-w-[570px] flex-col items-stretch gap-2 sm:flex-row"
            >
              <input
                aria-label="Newsletter email"
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setMessage('');
                }}
                placeholder="you@example.com"
                className="box-border !h-[50px] !min-h-[50px] w-full min-w-0 flex-1 rounded-xl border border-[#dce5df] bg-white px-4 !text-[15px] !leading-none text-[#26352d] shadow-sm outline-none transition placeholder:!text-[15px] placeholder:text-[#a0aaa4] focus:border-[#08a66b] focus:ring-2 focus:ring-[#08a66b]/15"
              />

              <button
                type="submit"
                className="box-border inline-flex !h-[50px] !min-h-[50px] w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#08b77b] to-[#009e69] px-5 !text-[15px] !leading-none font-bold text-white shadow-[0_5px_13px_rgba(0,166,107,0.2)] transition hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 sm:w-auto"
              >
                Subscribe
                <ArrowRight size={14} />
              </button>
            </form>

            {/* Form Message */}
            {message && (
              <p
                role="status"
                aria-live="polite"
                className="mt-2 flex items-start gap-2 text-sm text-[#078b59]"
              >
                <CheckCircle2 size={14} className="mt-0.5 shrink-0" />
                {message}
              </p>
            )}

            {/* Privacy Note */}
            <p className="mt-3 flex items-center gap-1 text-xs text-[#929d96]">
              <span className="text-[#d5ae39]">✦</span>
              Unsubscribe anytime. No spam, ever.
            </p>
          </div>

          {/* Mobile App */}
          <div className="relative isolate flex min-h-[265px] w-full min-w-0 flex-col justify-center overflow-hidden rounded-[20px] border border-white/10 bg-gradient-to-br from-[#14243a] via-[#111d30] to-[#202b43] p-5 text-white shadow-[0_12px_30px_rgba(17,29,48,0.18)] sm:p-6 lg:min-h-[276px] lg:p-6">

            <div className="pointer-events-none absolute -right-12 -top-16 -z-10 h-48 w-48 rounded-full bg-[#00c78b]/20 blur-[55px]" />

            <div className="pointer-events-none absolute -bottom-20 -left-12 -z-10 h-40 w-40 rounded-full bg-[#3974b8]/15 blur-[50px]" />

            {/* App Label */}
            <div>
              <span className="inline-flex items-center rounded-full border border-[#12c795]/20 bg-[#0cb889]/15 px-3 py-1 text-[10px] font-extrabold tracking-wide text-[#42d4a1]">
                <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-[#32dca7]" />
                MOBILE APP
              </span>
            </div>

            <h3 className="mt-4 text-2xl font-extrabold leading-tight">
              Shop Faster on Our App
            </h3>

            <p className="mt-2 text-sm leading-6 text-[#b9c4d2]">
              Get app-exclusive deals & 15% off your first order.
            </p>

            {/* App Store Button */}
            <a
              href="https://www.apple.com/app-store/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 flex min-h-[43px] items-center gap-3 rounded-lg border border-white/10 bg-[#344155]/80 px-3 py-2 transition hover:bg-[#43536a]"
            >
              <Apple size={22} />

              <span>
                <span className="block text-[9px] leading-3 text-[#aab7c7]">
                  DOWNLOAD ON
                </span>

                <span className="block text-sm font-semibold leading-5">
                  App Store
                </span>
              </span>
            </a>

            {/* Google Play Button */}
            <a
              href="https://play.google.com/store"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 flex min-h-[43px] items-center gap-3 rounded-lg border border-white/10 bg-[#344155]/80 px-3 py-2 transition hover:bg-[#43536a]"
            >
              <Play size={21} />

              <span>
                <span className="block text-[9px] leading-3 text-[#aab7c7]">
                  GET IT ON
                </span>

                <span className="block text-sm font-semibold leading-5">
                  Google Play
                </span>
              </span>
            </a>

            {/* App Rating */}
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              <span className="tracking-[1px] text-[#ffc928]">
                ★★★★★
              </span>

              <span className="text-[#d0d8e3]">
                4.9 · 100K+ downloads
              </span>
            </div>
          </div>

        </div>
      </section>
    </>
  );
}
