
import Link from 'next/link';
import {
  ShoppingCart,
  Mail,
  MapPin,
  Phone,
  Facebook,
  Instagram,
  Youtube,
} from 'lucide-react';

export default function Footer() {
  return (
    <footer className="w-full mt-0 bg-[#101a2b] text-[#b7c0cf]">

      {/* Main Footer */}
      <div className="wrap grid grid-cols-1 gap-8 py-9 sm:grid-cols-2 sm:gap-9 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr] lg:gap-8 lg:py-11">

        {/* Brand Information */}
        <div className="min-w-0">

          <Link
            href="/"
            className="mb-4 inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-lg font-extrabold text-[#172a20] transition hover:bg-[#f0fff6]"
          >
            <ShoppingCart
              size={20}
              className="text-[#08af59]"
            />
            FreshCart
          </Link>

          <p className="max-w-[320px] text-xs leading-[1.8] text-[#aab5c5]">
            FreshCart is your one-stop destination for quality products.
            From fashion to electronics, we bring you the best brands
            at competitive prices with a seamless shopping experience.
          </p>

          {/* Contact Information */}
          <div className="mt-5 grid gap-3 text-xs">

            <a
              href="tel:+18001234567"
              className="flex items-center gap-2 transition hover:text-[#12b568]"
            >
              <Phone size={14} className="shrink-0 text-[#12b568]" />
              +1 (800) 123-4567
            </a>

            <a
              href="mailto:support@freshcart.com"
              className="flex items-center gap-2 transition hover:text-[#12b568]"
            >
              <Mail size={14} className="shrink-0 text-[#12b568]" />
              support@freshcart.com
            </a>

            <span className="flex items-center gap-2">
              <MapPin size={14} className="shrink-0 text-[#12b568]" />
              123 Commerce Street, New York
            </span>

          </div>

          {/* Social Media */}
          <div className="mt-5 flex gap-3">

            <a
              href="https://www.facebook.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="social-icon transition hover:-translate-y-1 hover:text-[#12b568]"
            >
              <Facebook size={17} />
            </a>

            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="social-icon transition hover:-translate-y-1 hover:text-[#12b568]"
            >
              <Instagram size={17} />
            </a>

            <a
              href="https://www.youtube.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              className="social-icon transition hover:-translate-y-1 hover:text-[#12b568]"
            >
              <Youtube size={17} />
            </a>

          </div>
        </div>

        {/* Shop */}
        <div>
          <h3 className="mb-4 text-sm font-bold text-white">
            Shop
          </h3>

          <div className="grid gap-3 text-xs text-[#aab5c5]">

            <Link className="transition hover:text-[#12b568]" href="/products">
              All Products
            </Link>

            <Link className="transition hover:text-[#12b568]" href="/categories">
              Categories
            </Link>

            <Link className="transition hover:text-[#12b568]" href="/brands">
              Brands
            </Link>

            <Link className="transition hover:text-[#12b568]" href="/products?q=electronics">
              Electronics
            </Link>

            <Link className="transition hover:text-[#12b568]" href="/products?q=men">
              Men's Fashion
            </Link>

            <Link className="transition hover:text-[#12b568]" href="/products?q=women">
              Women's Fashion
            </Link>

          </div>
        </div>

        {/* Account */}
        <div>
          <h3 className="mb-4 text-sm font-bold text-white">
            Account
          </h3>

          <div className="grid gap-3 text-xs text-[#aab5c5]">

            <Link className="transition hover:text-[#12b568]" href="/profile">
              My Account
            </Link>

            <Link className="transition hover:text-[#12b568]" href="/orders">
              Orders
            </Link>

            <Link className="transition hover:text-[#12b568]" href="/wishlist">
              Wishlist
            </Link>

            <Link className="transition hover:text-[#12b568]" href="/cart">
              Shopping Cart
            </Link>

            <Link className="transition hover:text-[#12b568]" href="/login">
              Sign In
            </Link>

            <Link className="transition hover:text-[#12b568]" href="/register">
              Create Account
            </Link>

          </div>
        </div>

        {/* Support */}
        <div>
          <h3 className="mb-4 text-sm font-bold text-white">
            Support
          </h3>

          <div className="grid gap-3 text-xs text-[#aab5c5]">

            <a
              className="transition hover:text-[#12b568]"
              href="mailto:support@freshcart.com"
            >
              Contact Us
            </a>

            <Link className="transition hover:text-[#12b568]" href="/support">
              Help Center
            </Link>

            <Link className="transition hover:text-[#12b568]" href="/shipping">
              Shipping Info
            </Link>

            <Link className="transition hover:text-[#12b568]" href="/returns">
              Returns & Refunds
            </Link>

            <Link className="transition hover:text-[#12b568]" href="/orders">
              Track Order
            </Link>

          </div>
        </div>

        {/* Legal */}
        <div>
          <h3 className="mb-4 text-sm font-bold text-white">
            Legal
          </h3>

          <div className="grid gap-3 text-xs text-[#aab5c5]">

            <Link className="transition hover:text-[#12b568]" href="/privacy">
              Privacy Policy
            </Link>

            <Link className="transition hover:text-[#12b568]" href="/terms">
              Terms of Service
            </Link>

          </div>
        </div>

      </div>

      {/* Bottom Bar */}
      <div className="border-t border-[#ffffff19]">

        <div className="wrap flex flex-col items-center justify-between gap-3 py-4 text-center text-[11px] text-[#8997ac] sm:flex-row sm:text-left">

          <span>
            © 2026 FreshCart. All rights reserved.
          </span>

          <span>
            Visa · Mastercard · PayPal
          </span>

        </div>

      </div>

    </footer>
  );
}
