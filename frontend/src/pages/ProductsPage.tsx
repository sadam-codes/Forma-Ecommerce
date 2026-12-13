import { resolveImageUrl } from "../api/imageUrl";
import { Pagination } from "../components/Pagination";
import { PackageOpen, Search, ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { StoreLayout } from "../components/StoreLayout";
import { useProducts } from "../hooks/useProducts";
import { formatPrice } from "../types/product";
import { ProductToolbar } from "../components/ProductToolbar";
import { AddToCartButton } from "../components/AddToCartButton";
import type { ProductSort, ProductView } from "../components/ProductToolbar";

export function ProductsPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [view, setView] = useState<ProductView>("grid");
  const [sort, setSort] = useState<ProductSort>("relevant");
  const [pageSize, setPageSize] = useState(48);
  const [page, setPage] = useState(1);
  const { products, total, totalPages, categories, loading, error, reload } =
    useProducts({
      search: search.trim(),
      category,
      page,
      limit: pageSize,
      sort,
    });
  const start = (page - 1) * pageSize;
  const hasFilters = Boolean(search.trim() || category);
  return (
    <StoreLayout>
      <div className="collection-heading">
        <div>
          <span className="text-[9px] leading-relaxed font-semibold tracking-[1.6px] text-muted">
            THE FORMA COLLECTION
          </span>
          <h1>
            Find your next <em>favorite.</em>
          </h1>
          <p>Everyday things. A little extraordinary.</p>
        </div>
        <span className="text-[11px] whitespace-nowrap text-[#87917a]">
          {loading ? "Loading collection…" : `${total} pieces found`}
        </span>
      </div>
      <div className="flex flex-col-reverse items-stretch justify-between gap-4 border-y border-[#dfe4d5] py-4 md:flex-row md:items-center md:gap-6">
        <div
          className="flex min-w-0 flex-wrap gap-1 md:gap-2 [&>button]:max-w-full [&>button]:rounded-full [&>button]:px-3 [&>button]:py-2 [&>button]:text-[10px] [&>button]:wrap-anywhere md:[&>button]:px-4 md:[&>button]:text-[11px]"
          aria-label="Filter by category"
        >
          <button
            className={
              !category
                ? "bg-ink text-[#fffef5]"
                : "text-[#859176] hover:bg-hover"
            }
            onClick={() => {
              setCategory("");
              setPage(1);
            }}
          >
            All pieces
          </button>
          {categories.map((value) => (
            <button
              className={
                category === value
                  ? "bg-ink text-[#fffef5]"
                  : "text-[#859176] hover:bg-hover"
              }
              key={value}
              onClick={() => {
                setCategory(value);
                setPage(1);
              }}
            >
              {value}
            </button>
          ))}
        </div>
        <label className="search-field">
          <Search size={17} />
          <input
            aria-label="Search products"
            placeholder="Find something good…"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
        </label>
      </div>
      <ProductToolbar
        view={view}
        onViewChange={setView}
        pageSize={pageSize}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
        sort={sort}
        onSortChange={(value) => {
          setSort(value);
          setPage(1);
        }}
      />
      {loading ? (
        <div
          className="grid grid-cols-2 gap-x-3.5 gap-y-7 md:grid-cols-3 md:gap-6 lg:grid-cols-4"
          aria-label="Loading products"
          role="status"
        >
          {[1, 2, 3, 4].map((item) => (
            <div
              className="mt-6 min-h-64 animate-pulse rounded-md bg-[#eceee3] md:min-h-[340px] motion-reduce:animate-none"
              key={item}
            />
          ))}
        </div>
      ) : error ? (
        <div
          className="collection-state"
          role="alert"
        >
          <PackageOpen size={32} />
          <h2>The collection couldn't load.</h2>
          <p>{error}</p>
          <button
            className="button-primary"
            onClick={reload}
          >
            Try again
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="collection-state">
          <PackageOpen size={34} />
          <h2>
            {hasFilters ? "No matching pieces." : "Good things are on the way."}
          </h2>
          <p>
            {hasFilters
              ? "Try another search or category."
              : "Check back soon for new additions to the collection."}
          </p>
          {hasFilters && (
            <button
              className="text-link"
              onClick={() => {
                setSearch("");
                setCategory("");
                setPage(1);
              }}
            >
              Clear filters <ArrowUpRight size={16} />
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="pt-6 pb-4 text-[10px] text-[#909881]" role="status">
            Showing {start + 1}–{start + products.length} of {total}{" "}
            {total === 1 ? "piece" : "pieces"}
          </div>
          <div
            data-view={view}
            className={`group/products grid gap-x-3.5 gap-y-7 md:gap-6 ${view === "grid" ? "grid-cols-2 md:grid-cols-3 lg:grid-cols-4" : "grid-cols-1"}`}
          >
            {products.map((product) => (
              <article
                className="product-card"
                key={product.id}
              >
                <div className="product-card-image">
                  {product.imageUrl ? (
                    <img
                      src={resolveImageUrl(product.imageUrl)}
                      alt={product.name}
                      loading="lazy"
                      decoding="async"
                      className="transition-transform duration-500 hover:scale-[1.035] motion-reduce:transform-none motion-reduce:transition-none"
                      onError={(event) => {
                        event.currentTarget.hidden = true;
                      }}
                    />
                  ) : null}
                  <PackageOpen
                    className="text-[#b0b9a1]"
                    size={40}
                    strokeWidth={1}
                  />
                  <span
                    className={`absolute top-2 left-2 z-20 rounded-sm bg-[#fffdf1ed] px-2 py-1 text-[8px] md:top-3.5 md:left-3.5 md:text-[9px] ${product.stock === 0 ? "text-[#99765f]" : "text-[#6b7d59]"}`}
                  >
                    {product.stock === 0 ? "Out of stock" : "In stock"}
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2 text-[10px] text-[#8b967e] [&>span:first-child]:min-w-0 [&>span:first-child]:wrap-anywhere [&>span:last-child]:text-xs [&>span:last-child]:whitespace-nowrap [&>span:last-child]:text-[#405438] group-data-[view=list]/products:mt-0 group-data-[view=compact]/products:mt-0">
                  <span>{product.category}</span>
                  <span>{formatPrice(product.price)}</span>
                </div>
                <h2>{product.name}</h2>
                <p>{product.description}</p>
                <AddToCartButton product={product} />
              </article>
            ))}
          </div>
          {totalPages > 1 && (
            <Pagination page={page} totalPages={totalPages} onChange={setPage} label="Product pages" />
          )}
        </>
      )}
    </StoreLayout>
  );
}
