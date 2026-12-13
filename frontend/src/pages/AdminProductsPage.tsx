import { resolveImageUrl } from "../api/imageUrl";
import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  ArrowUpRight,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { StoreLayout } from "../components/StoreLayout";
import { ProductForm } from "../components/ProductForm";
import { useAuth } from "../hooks/useAuth";
import { useProducts } from "../hooks/useProducts";
import { useToast } from "../hooks/useToast";
import { getErrorMessage } from "../api/axios";
import { productsApi } from "../api/products";
import { formatPrice } from "../types/product";
import type { Product } from "../types/product";
import { Pagination } from "../components/Pagination";

export function AdminProductsPage() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "admin") return <Navigate to="/home" replace />;
  return <ProductManagement />;
}

function ProductManagement() {
  const notify = useToast();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const { products, total, totalPages, categories, loading, error, reload } = useProducts({ search, page, limit: 24 });
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const visible = products;

  async function remove(product: Product) {
    setDeleting(true);
    try {
      await productsApi.remove(product.id);
      if (products.length === 1 && page > 1) setPage(page - 1);
      window.dispatchEvent(new Event("products-updated"));
      notify(
        "success",
        "Product deleted",
        `${product.name} has been removed from the collection.`,
      );
      setConfirmId(null);
    } catch (error) {
      notify("error", "Could not delete product", getErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <StoreLayout>
      <div className="collection-heading">
        <div>
          <span className="text-[9px] leading-relaxed font-semibold tracking-[1.6px] text-muted">
            ADMIN WORKSPACE
          </span>
          <h1>
            Your collection, <em>curated.</em>
          </h1>
          <p>A little care behind every piece. Manage your products here.</p>
        </div>
        <button
          className="button-primary"
          onClick={() => {
            setEditing(null);
            setShowForm(true);
          }}
        >
          <Plus size={18} /> Add product
        </button>
      </div>
      {showForm && (
        <ProductForm
          key={editing?.id ?? "new"}
          product={editing}
          onClose={() => setShowForm(false)}
          onSaved={() => {
            setShowForm(false);
          }}
        />
      )}
      <div className="inventory-summary">
        <div>
          <span>Total products</span>
          <strong>{loading ? "—" : total}</strong>
        </div>
        <div>
          <span>Categories</span>
          <strong>
            {loading
              ? "—"
              : categories.length}
          </strong>
        </div>
        <div>
          <span>Out of stock on this page</span>
          <strong>
            {loading
              ? "—"
              : products.filter((product) => product.stock === 0).length}
          </strong>
        </div>
      </div>
      <section
        className="min-w-0 overflow-hidden rounded-lg border border-[#dfe5d4] bg-[#fcfcf7]"
        aria-label="Product inventory"
      >
        <div className="flex flex-col items-stretch justify-between gap-4 px-4 py-5 md:flex-row md:items-center md:px-6 [&>h2]:flex [&>h2]:items-center [&>h2]:gap-2.5 [&>h2]:text-sm [&>h2]:font-medium [&>h2>span]:rounded [&>h2>span]:bg-[#eaf0df] [&>h2>span]:px-2 [&>h2>span]:py-1 [&>h2>span]:text-[10px] [&>h2>span]:text-[#819070]">
          <h2>
            Product inventory <span>{total}</span>
          </h2>
          <label className="search-field">
            <Search size={17} />
            <input
              aria-label="Search inventory"
              placeholder="Search products or categories…"
              value={search}
              onChange={(event) => { setSearch(event.target.value); setPage(1); }}
            />
          </label>
        </div>
        {loading ? (
          <div
            className="collection-state"
            role="status"
          >
            Loading your collection…
          </div>
        ) : error ? (
          <div
            className="collection-state"
            role="alert"
          >
            <p>{error}</p>
            <button
              className="button-primary"
              onClick={reload}
            >
              Try again
            </button>
          </div>
        ) : visible.length === 0 ? (
          <div className="collection-state">
            <Package size={32} />
            <h2>
              {products.length
                ? "No matching products."
                : "Your collection starts here."}
            </h2>
            <p>
              {products.length
                ? "Try a different name or category."
                : "Use Add product to create your first listing."}
            </p>
          </div>
        ) : (
          <div className="max-w-full overflow-x-auto overscroll-x-contain">
            <table className="w-full min-w-[780px] border-collapse text-left [&_th]:bg-[#f0f2e9] [&_th]:px-4 [&_th]:py-3.5 [&_th]:text-[9px] [&_th]:font-medium [&_th]:tracking-wider [&_th]:text-[#8b977d] [&_th]:uppercase [&_td]:border-t [&_td]:border-[#e6eadd] [&_td]:px-4 [&_td]:py-4 [&_td]:text-xs lg:[&_th]:px-6 lg:[&_td]:px-6">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="flex min-w-[200px] items-center gap-3 [&>div]:flex [&>div]:min-w-0 [&>div]:flex-col [&>div]:gap-1.5 [&_strong]:max-w-[280px] [&_strong]:text-xs [&_strong]:font-medium [&_strong]:wrap-anywhere [&>div>span]:max-w-[210px] [&>div>span]:truncate [&>div>span]:text-[10px] [&>div>span]:text-[#929d83]">
                        <span className="relative grid h-[52px] w-12 shrink-0 place-items-center overflow-hidden rounded bg-[#eeeee3] text-[#a0ae8c] [&>img]:absolute [&>img]:size-full [&>img]:object-cover">
                          <Package size={20} />
                          {product.imageUrl && (
                            <img
                              src={resolveImageUrl(product.imageUrl)}
                              alt=""
                              onError={(event) => {
                                event.currentTarget.hidden = true;
                              }}
                            />
                          )}
                        </span>
                        <div>
                          <strong>{product.name}</strong>
                          <span>{product.description}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="inline-block max-w-40 truncate rounded bg-[#eff1e7] px-2.5 py-1.5 text-[10px] text-[#7b8a6a]">
                        {product.category}
                      </span>
                    </td>
                    <td className="whitespace-nowrap text-[#526747]">
                      {formatPrice(product.price)}
                    </td>
                    <td>
                      <span
                        className={`inline-flex items-center gap-2 text-[10px] whitespace-nowrap [&>span]:size-1.5 [&>span]:rounded-full [&>span]:bg-current ${product.stock === 0 ? "text-[#b28a68]" : "text-[#7d906b]"}`}
                      >
                        <span />
                        {product.stock === 0
                          ? "Out of stock"
                          : `${product.stock} available`}
                      </span>
                    </td>
                    <td>
                      {confirmId === product.id ? (
                        <div className="flex min-w-[150px] flex-wrap items-center gap-2 [&>span]:w-full [&>span]:text-[10px] [&>span]:text-[#9f6b55] [&>button]:rounded [&>button]:border [&>button]:border-[#e2cebe] [&>button]:bg-[#fcf3ed] [&>button]:px-2 [&>button]:py-1 [&>button]:text-[10px] [&>button]:text-[#9b654c]">
                          <span>Delete this product?</span>
                          <button
                            disabled={deleting}
                            onClick={() => remove(product)}
                          >
                            {deleting ? "Deleting…" : "Delete"}
                          </button>
                          <button
                            disabled={deleting}
                            onClick={() => setConfirmId(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex gap-2 [&>button]:size-8 [&>button]:rounded">
                          <button
                            className="button-icon"
                            aria-label={`Edit ${product.name}`}
                            onClick={() => {
                              setEditing(product);
                              setShowForm(true);
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-[#e6d5c9] bg-surface text-[#ac7964] hover:bg-[#f5e9df]"
                            aria-label={`Delete ${product.name}`}
                            onClick={() => setConfirmId(product.id)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="flex items-center justify-between gap-4 border-t border-[#e6eadd] px-4 py-5 text-[10px] text-[#929d82] md:px-6">
          <span>
            {visible.length} {visible.length === 1 ? "product" : "products"}{" "}
            shown
          </span>
          <Link
            className="text-link"
            to="/products"
          >
            View storefront <ArrowUpRight size={14} />
          </Link>
        </div>
      </section>
      {!loading && !error && <Pagination page={page} totalPages={totalPages} onChange={setPage} label="Inventory pages" />}
    </StoreLayout>
  );
}
