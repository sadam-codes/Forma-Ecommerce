import {
  ArrowRight,
  Asterisk,
  Leaf,
  PackageCheck,
  Sparkles,
} from "lucide-react";
import { Link, Navigate } from "react-router-dom";
import { StoreLayout } from "../components/StoreLayout";
import { useAuth } from "../hooks/useAuth";
import { FeaturedProducts } from "../components/FeaturedProducts";

export function HomePage() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return (
    <StoreLayout>
      <section className="grid overflow-hidden rounded-lg bg-[#eeeee5] md:min-h-[530px] md:grid-cols-2">
        <div className="home-introduction">
          <span className="text-[9px] leading-relaxed font-semibold tracking-[1.6px] text-muted">
            <Asterisk size={16} /> THE EVERYDAY COLLECTION
          </span>
          <h1>
            Good things.
            <br />
            Better <em>everydays.</em>
          </h1>
          <p>
            A little considered. A little unexpected. Discover the things that
            make your everyday feel more like you.
          </p>
          <Link
            className="button-primary"
            to="/products"
          >
            Explore the collection <ArrowRight size={18} />
          </Link>
          <span className="mt-7 block font-[Georgia] text-[13px] text-[#8c947e] italic">
            Less noise. More of what you love.
          </span>
        </div>
        <div className="relative min-h-[300px] md:min-h-[400px] [&>img]:absolute [&>img]:size-full [&>img]:object-cover">
          <img
            src="/auth-interior.jpg"
            alt="Sunlit living room with natural textures and thoughtful details"
          />
          <span className="absolute inset-x-6 bottom-6 flex items-center justify-between gap-5 rounded border border-white/20 bg-[#27332965] px-5 py-4 text-[9px] tracking-[1.5px] text-[#fffdf3] backdrop-blur-md">
            <span>A LITTLE LESS ORDINARY</span>
            <ArrowRight size={20} />
          </span>
        </div>
      </section>
      <section className="flex flex-col items-start justify-between gap-4 pt-9 pb-6 md:flex-row md:items-center md:gap-10 md:pt-14 md:pb-9 [&_h2]:mt-3.5 [&_h2]:font-[Georgia] [&_h2]:text-[32px] [&_h2]:tracking-tight md:[&_h2]:text-[37px] [&_em]:text-[#6a7c58] [&>p]:max-w-[340px] [&>p]:wrap-anywhere [&>p]:text-xs [&>p]:leading-loose [&>p]:text-[#89917d]">
        <div>
          <span className="text-[9px] leading-relaxed font-semibold tracking-[1.6px] text-muted">
            WELCOME TO YOUR EVERYDAY
          </span>
          <h2>
            Make yourself <em>at home.</em>
          </h2>
        </div>
        <p>
          Hello {user.name.split(" ")[0]}, take a look around. Your next
          favorite thing might be waiting in the collection.
        </p>
      </section>
      <FeaturedProducts />
      <section
        className="store-benefits"
        aria-label="The Forma approach"
      >
        <article>
          <Leaf size={23} />
          <h3>Thoughtfully chosen</h3>
          <p>Explore a collection with a little more character.</p>
        </article>
        <article>
          <Sparkles size={23} />
          <h3>Made for your everyday</h3>
          <p>Find inspiration in the details that feel like you.</p>
        </article>
        <article>
          <PackageCheck size={23} />
          <h3>All in one place</h3>
          <p>Browse products, explore categories, and find your favorites.</p>
        </article>
      </section>
      {user.role === "admin" && (
        <div className="mt-9 flex flex-col items-start justify-between gap-5 rounded-md bg-[#edf0e5] p-6 md:flex-row md:items-center md:p-8 [&_h3]:my-2.5 [&_h3]:font-[Georgia] [&_h3]:text-[28px] [&_p]:text-xs [&_p]:text-[#818b74]">
          <div>
            <span className="text-[9px] leading-relaxed font-semibold tracking-[1.6px] text-muted">
              YOUR WORKSPACE
            </span>
            <h3>Make the collection your own.</h3>
            <p>Add products and keep your catalog up to date.</p>
          </div>
          <Link
            className="button-secondary"
            to="/admin/products"
          >
            Manage products <ArrowRight size={18} />
          </Link>
        </div>
      )}
    </StoreLayout>
  );
}
