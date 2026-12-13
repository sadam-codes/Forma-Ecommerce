import { resolveImageUrl } from "../api/imageUrl";
import { Pagination } from "../components/Pagination";
import {
  ArrowLeft,
  ArrowUpRight,
  PackageCheck,
  PackageOpen,
} from "lucide-react";
import { Link, Navigate, useParams } from "react-router-dom";
import { useState } from "react";
import { ProductToolbar, type ProductView } from "../components/ProductToolbar";
import { useApi } from "../hooks/useApi";
import { StoreLayout } from "../components/StoreLayout";
import { useAuth } from "../hooks/useAuth";
import { formatPrice } from "../types/product";
import type { Order, OrderPage } from "../types/order";

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  year: "numeric",
  month: "long",
  day: "numeric",
});
const date = (value: string) => dateFormatter.format(new Date(value));
const sortOptions = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "total-low", label: "Total: low to high" },
  { value: "total-high", label: "Total: high to low" },
] as const;
type OrderSort = (typeof sortOptions)[number]["value"];

export function OrdersPage() {
  const { user } = useAuth();
  const { id } = useParams();
  const [view, setView] = useState<ProductView>("grid");
  const [sort, setSort] = useState<OrderSort>("newest");
  const [pageSize, setPageSize] = useState(48);
  const [page, setPage] = useState(1);
  const url = id ? `/orders/${id}` : `/orders?page=${page}&limit=${pageSize}&sort=${sort}`;
  const { data, error, loading, reload } = useApi<Order | OrderPage>(
    user ? url : null,
  );
  const orders = data ? ("orders" in data ? data.orders : [data]) : [];
  const totalPages = data && "totalPages" in data ? Math.max(1, data.totalPages) : 1;
  const currentPage = page;
  if (!user) return <Navigate to="/login" replace />;
  return (
    <StoreLayout>
      <div className="mx-auto w-full max-w-5xl">
        {id && (
          <Link
            to="/orders"
            className="inline-flex items-center gap-2 text-xs text-[#78886b]"
          >
            <ArrowLeft size={14} /> All your orders
          </Link>
        )}
        <p className="mt-7 text-[10px] tracking-[2px] text-muted">
          THE GOOD THINGS YOU CHOSE
        </p>
        <h1 className="mt-3 max-w-2xl font-[Georgia] text-[clamp(32px,4vw,46px)] leading-tight tracking-tight">
          {id ? "Your order." : "Your everyday favorites."}
        </h1>
        <p className="mt-4 text-sm text-[#858e79]">
          {id
            ? "Every detail, all in one place."
            : "A little history of things you love."}
        </p>
        {!id && (
          <ProductToolbar
            label="Orders"
            view={view}
            onViewChange={setView}
            pageSize={pageSize}
            onPageSizeChange={(size) => { setPageSize(size); setPage(1); }}
            sort={sort}
            onSortChange={(value) => { setSort(value); setPage(1); }}
            sortOptions={sortOptions}
          />
        )}
        {loading ? (
          <p role="status" className="py-20 text-center text-muted">
            Finding your orders...
          </p>
        ) : error ? (
          <div
            role="alert"
            className="mt-8 rounded-md bg-[#f7eade] p-5 text-sm text-[#875e45]"
          >
            {error}
            <button className="ml-3 underline" onClick={reload}>
              Try again
            </button>
          </div>
        ) : !orders.length ? (
          <div className="flex flex-col items-center gap-5 py-20 text-center text-[#7b896c]">
            <PackageOpen size={40} strokeWidth={1} />
            <h2 className="font-[Georgia] text-3xl text-ink">
              Your story starts here.
            </h2>
            <p className="text-sm">
              Your orders will appear here once you place your first one.
            </p>
            <Link
              to="/products"
              className="rounded-md bg-ink px-6 py-4 text-sm text-white"
            >
              Explore the collection
            </Link>
          </div>
        ) : (
          <div data-view={id ? "list" : view} className={`group/orders mt-8 grid items-start gap-5 ${!id && view === "grid" ? "md:grid-cols-2" : "grid-cols-1"}`}>
            {orders.map((order) => (
              <article
                key={order.id}
                className="min-w-0 overflow-hidden rounded-xl border border-[#dfe4d5] bg-surface"
              >
                <header className="grid grid-cols-2 items-center gap-x-5 gap-y-5 border-b border-[#e0e5d7] bg-[#eef0e6] p-4 sm:group-data-[view=list]/orders:grid-cols-[minmax(0,1fr)_auto_auto_auto] sm:gap-x-6 sm:px-6 sm:py-5 group-data-[view=compact]/orders:gap-y-3 group-data-[view=compact]/orders:py-3">
                  <div className="min-w-0">
                    <p className="text-[10px] tracking-wider text-muted">
                      ORDER #{order.id.slice(0, 8).toUpperCase()}
                    </p>
                    <p className="mt-2 text-xs text-[#7e8971]">
                      {date(order.createdAt)}
                    </p>
                  </div>
                  <span className="inline-flex w-fit items-center justify-self-end gap-2 rounded-full bg-[#e0e7d6] px-3 py-2 text-[11px] whitespace-nowrap text-[#526b44] sm:justify-self-start">
                    <PackageCheck size={14} />
                    {order.status === "placed" ? "Order placed" : order.status}
                  </span>
                  <div className="sm:min-w-24 sm:border-l sm:border-[#d7dfcd] sm:pl-8">
                    <p className="text-[10px] text-muted">Order total</p>
                    <strong className="mt-1 block text-lg font-medium">
                      {formatPrice(order.totalAmount)}
                    </strong>
                  </div>
                  {!id && (
                    <Link
                      to={`/orders/${order.id}`}
                      className="inline-flex w-fit items-center justify-self-end gap-2 rounded-md border border-[#d7dfcd] bg-surface px-3 py-2.5 text-xs whitespace-nowrap text-[#526b44] transition-colors hover:bg-[#e4eadb]"
                    >
                      View order <ArrowUpRight size={15} />
                    </Link>
                  )}
                </header>
                <ul className="divide-y divide-[#e4e8dc] px-4 sm:px-6">
                  {order.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center gap-4 py-5 sm:gap-5 sm:py-6 group-data-[view=compact]/orders:py-3 group-data-[view=compact]/orders:[&_h2]:text-base"
                    >
                      <div className="relative grid h-24 w-20 shrink-0 place-items-center overflow-hidden rounded-lg border border-[#e7e9df] bg-[#f3f3eb] text-[#a3b094] sm:h-28 sm:w-24 group-data-[view=compact]/orders:h-14 group-data-[view=compact]/orders:w-12">
                        <PackageOpen size={24} strokeWidth={1} />
                        {item.imageUrl && (
                          <img
                            src={resolveImageUrl(item.imageUrl)}
                            alt={item.name}
                            loading="lazy"
                            className="absolute size-full object-contain"
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h2 className="font-[Georgia] text-lg leading-snug wrap-anywhere sm:text-[22px]">
                          {item.name}
                        </h2>
                        <p className="mt-2 text-xs text-muted">
                          Quantity: {item.quantity}
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          {formatPrice(item.unitPrice)} each
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
                {id && (
                  <div className="border-t border-[#e0e5d7] p-5 sm:p-6">
                    <h2 className="text-sm font-medium">Shipping address</h2>
                    <p className="mt-3 max-w-xl text-sm leading-7 whitespace-pre-wrap wrap-anywhere text-muted">
                      {order.shippingAddress}
                    </p>
                    <p className="mt-5 text-[10px] wrap-anywhere text-[#9aa28d]">
                      Reference: {order.id}
                    </p>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
        {!id && !loading && !error && totalPages > 1 && (
          <Pagination page={currentPage} totalPages={totalPages} onChange={setPage} label="Order pages" />
        )}
      </div>
    </StoreLayout>
  );
}
