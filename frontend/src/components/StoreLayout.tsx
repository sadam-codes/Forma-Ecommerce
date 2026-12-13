import type { ReactNode } from "react";
import {
  Asterisk,
  ArrowUpRight,
  UserRound,
  ShoppingBag,
} from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { SignOutButton } from './SignOutButton';
import { useCart } from "../hooks/useCart";

const currentYear = new Date().getFullYear();

export function StoreLayout({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { cart } = useCart();
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[1600px] flex-col px-4 sm:px-6 lg:px-11 2xl:px-14">
      <header className="flex min-h-28 flex-wrap items-center justify-between gap-x-4 border-b border-[#e4e6dc] py-4 md:min-h-24 lg:flex-nowrap md:gap-7 md:py-0">
        <Link
          to="/home"
          className="brand-link"
          aria-label="Forma home"
        >
          <Asterisk strokeWidth={1.3} />
          forma<span>®</span>
        </Link>
        <nav
          className="store-navigation"
          aria-label="Main navigation"
        >
          <NavLink to="/home">Home</NavLink>
          <NavLink to="/products">Products</NavLink>
          {user && <NavLink to="/orders">My orders</NavLink>}
          {user?.role === "admin" && (
            <NavLink to="/admin/products">Manage products</NavLink>
          )}
        </nav>
        <div className="ml-auto flex min-w-0 items-center gap-2 md:ml-0 md:gap-4">
          <NavLink
            to="/cart"
            aria-label={`Shopping cart (${cart.totalQuantity} items)`}
            className="relative grid size-9 shrink-0 place-items-center rounded-full border border-border text-icon hover:bg-hover"
          >
            <ShoppingBag size={18} />
            {cart.totalQuantity > 0 && (
              <span className="absolute -top-1 -right-1 grid min-w-4 place-items-center rounded-full bg-ink px-1 text-[9px] leading-4 text-white">
                {cart.totalQuantity > 99 ? "99+" : cart.totalQuantity}
              </span>
            )}
          </NavLink>
          {user ? (
            <>
              <Link
                to="/profile"
                className="inline-flex max-w-28 items-center gap-2 rounded p-1 text-[10px] text-[#727b65] md:text-xs"
                aria-label="Your profile"
              >
                <UserRound size={18} className="min-[380px]:hidden" />
                <span className="hidden truncate min-[380px]:inline">
                  Hello, {user.name.split(" ")[0]}
                </span>
              </Link>
              <SignOutButton variant="icon" />
            </>
          ) : (
            <Link
              className="text-link"
              to="/login"
            >
              Sign in <ArrowUpRight size={15} />
            </Link>
          )}
        </div>
      </header>
      <main className="min-w-0 flex-1 py-6 pb-10 md:pt-9 md:pb-16">
        {children}
      </main>
      <footer className="flex justify-between gap-4 border-t border-[#e2e6d8] py-6 text-[9px] leading-relaxed text-[#919987] md:text-[10px] [&>span:last-child]:max-w-40 [&>span:last-child]:text-right md:[&>span:last-child]:max-w-none">
        <span>© {currentYear} Forma.</span>
        <span>Thoughtfully chosen. Beautifully yours.</span>
      </footer>
    </div>
  );
}
