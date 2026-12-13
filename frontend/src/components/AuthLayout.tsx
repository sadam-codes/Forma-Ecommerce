import type { ReactNode } from "react";
import { ArrowUpRight, Asterisk, Leaf, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";

const currentYear = new Date().getFullYear();

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[1800px] flex-col px-4 sm:px-6 lg:px-9">
      <header className="flex h-[72px] shrink-0 items-center justify-between gap-5 [@media(max-height:900px)]:h-[60px] [@media(max-height:650px)]:h-[52px]">
        <Link
          to="/"
          className="brand-link"
          aria-label="Forma home"
        >
          <Asterisk strokeWidth={1.3} />
          forma<span>®</span>
        </Link>
        <span className="hidden text-xs text-[#77796d] lg:block [&>em]:font-[Georgia] [&>em]:text-sm [&>em]:text-[#484f40]">
          Everyday things. <em>Extraordinary feeling.</em>
        </span>
        <span className="flex max-w-36 items-center gap-2 text-[9px] leading-relaxed text-[#707568] md:max-w-none md:text-[11px] [&>svg]:shrink-0">
          <ShoppingBag size={15} /> A more considered kind of shopping
        </span>
      </header>

      <main className="grid min-h-0 flex-1 grid-cols-1 gap-5 md:grid-cols-2 lg:gap-9">
        <aside
          className="relative isolate hidden min-h-0 overflow-hidden rounded-md bg-[#92846a] md:block"
          aria-label="The Forma collection"
        >
          <img
            className="absolute inset-0 -z-30 size-full object-cover object-[45%_center]"
            src="/auth-interior.jpg"
            alt="A sunlit living room with warm wood, natural textures, and a sculptural lounge chair"
          />
          <div className="absolute inset-0 -z-20 bg-linear-to-t from-[#172218e6] via-[#17221833] to-[#1824191f]" />
          <div className="absolute inset-x-6 top-6 flex items-center gap-2 text-[9px] font-medium tracking-[1.4px] text-[#fffaf0] [&>span:last-child]:ml-auto [&>span:last-child]:opacity-80">
            <Asterisk size={20} strokeWidth={1.3} /> THE EVERYDAY COLLECTION{" "}
            <span>01 / 26</span>
          </div>
          <div className="absolute inset-x-0 bottom-0 p-7 text-[#fffcf4] lg:p-10 [&>h2]:my-5 [&>h2]:font-[Georgia] [&>h2]:text-[clamp(38px,4.4vw,72px)] [&>h2]:leading-[1.03] [&>h2]:tracking-[-2px] [&_em]:text-[#e2e8c7] [&>p]:mb-7 [&>p]:text-xs [&>p]:leading-loose [&>p]:text-[#f4f3e2cf]">
            <span className="text-[9px] leading-relaxed font-semibold tracking-[1.6px] text-[#f5f0d5]">
              A LITTLE LESS ORDINARY
            </span>
            <h2>
              Good things.
              <br />
              Better <em>everydays.</em>
            </h2>
            <p>
              Find the things you’ll reach for, live with,
              <br className="hidden lg:block" /> and love a little more each
              day.
            </p>
            <div className="flex items-center justify-between gap-4 border-t border-white/30 pt-5 [&>span:first-child]:flex [&>span:first-child]:items-center [&>span:first-child]:gap-2 [&>span:first-child]:text-[10px] [&_svg]:shrink-0">
              <span>
                <Leaf size={15} /> Thoughtfully chosen. Beautifully yours.
              </span>
              <span className="grid size-10 shrink-0 place-items-center rounded-full border border-white/40">
                <ArrowUpRight size={25} strokeWidth={1.2} />
              </span>
            </div>
          </div>
        </aside>

        <section className="flex min-w-0 items-center justify-center px-0 py-3 md:px-5 md:py-4">
          {children}
        </section>
      </main>

      <footer className="flex items-center justify-between gap-4 py-3.5 text-[9px] text-[#919587] [&>span:last-child]:flex [&>span:last-child]:items-center [&>span:last-child]:gap-3 [@media(max-height:900px)]:hidden">
        <span>© {currentYear} Forma. All the little things.</span>
        <span>
          Less noise. More of what you love.
          <span className="inline-block size-1 shrink-0 rounded-full bg-[#71896a]" />
        </span>
      </footer>
    </div>
  );
}
