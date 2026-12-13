import { resolveImageUrl } from "../api/imageUrl";
import { ArrowUpRight, PackageOpen } from "lucide-react";
import { Link } from "react-router-dom";
import { useProducts } from "../hooks/useProducts";
import { formatPrice } from "../types/product";

export function FeaturedProducts() {
  const { products, loading, error, reload } = useProducts({
    page: 1,
    limit: 4,
  });
  return (
    <section className="py-10 md:py-14" aria-labelledby="featured-heading">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[9px] tracking-[2px] text-muted">
            A FEW EVERYDAY FAVORITES
          </p>
          <h2
            id="featured-heading"
            className="mt-3 font-[Georgia] text-3xl tracking-tight md:text-4xl"
          >
            Good things, <em className="text-accent">just for you.</em>
          </h2>
        </div>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 py-2 text-xs text-[#607451] hover:underline"
        >
          View all products <ArrowUpRight size={16} />
        </Link>
      </div>
      {error ? (
        <div
          role="alert"
          className="rounded-lg border border-[#e0e4d7] p-6 text-sm text-muted"
        >
          {error}{" "}
          <button onClick={reload} className="ml-2 underline">
            Try again
          </button>
        </div>
      ) : loading ? (
        <div
          role="status"
          aria-label="Loading featured products"
          className="flex gap-4 overflow-hidden [&>div]:shrink-0 [&>div]:basis-[76%] sm:[&>div]:basis-[calc((100%_-_1rem)/2)] lg:[&>div]:basis-[calc((100%_-_3rem)/4)]"
        >
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="aspect-[4/5] animate-pulse rounded-lg bg-[#eeeee5] motion-reduce:animate-none"
            />
          ))}
        </div>
      ) : !products.length ? (
        <p className="rounded-lg bg-[#eef0e6] p-6 text-sm text-muted">
          Good things are on the way. Explore the collection again soon.
        </p>
      ) : (
        <div
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3"
          aria-label="Featured products"
        >
          {products.map((product) => (
            <Link
              key={product.id}
              to="/products"
              className="group min-w-0 shrink-0 basis-[76%] snap-start sm:basis-[calc((100%_-_1rem)/2)] lg:basis-[calc((100%_-_3rem)/4)]"
            >
              <div className="relative grid aspect-[4/4.5] place-items-center overflow-hidden rounded-lg bg-[#eeeee5] text-[#a5b195]">
                <PackageOpen size={38} strokeWidth={1} />
                {product.imageUrl && (
                  <img
                    src={resolveImageUrl(product.imageUrl)}
                    alt={product.name}
                    loading="lazy"
                    decoding="async"
                    onError={(event) => {
                      event.currentTarget.hidden = true;
                    }}
                    className="absolute size-full object-cover transition-transform duration-500 group-hover:scale-[1.035] motion-reduce:transform-none motion-reduce:transition-none"
                  />
                )}
                <span className="absolute top-3 left-3 rounded bg-[#fffdf1ed] px-2 py-1 text-[9px] text-[#6b7d59]">
                  {product.stock ? "In stock" : "Out of stock"}
                </span>
              </div>
              <div className="mt-4 flex flex-wrap justify-between gap-2 text-[10px] text-[#89967b]">
                <span className="wrap-anywhere">{product.category}</span>
                <span className="text-xs text-[#405438]">
                  {formatPrice(product.price)}
                </span>
              </div>
              <h3 className="mt-2 font-[Georgia] text-2xl wrap-anywhere group-hover:text-accent">
                {product.name}
              </h3>
              <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#929984]">
                {product.description}
              </p>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
