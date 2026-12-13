import { resolveImageUrl } from "../api/imageUrl";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import type { ChangeEvent, FormEvent } from "react";
import { ImagePlus, LoaderCircle, X } from "lucide-react";
import { getErrorMessage } from "../api/axios";
import { productsApi } from "../api/products";
import { useToast } from "../hooks/useToast";
import type { Product, ProductInput, ProductUpdate } from "../types/product";

interface Props {
  product: Product | null;
  onClose: () => void;
  onSaved: () => void;
}

export function ProductForm({ product, onClose, onSaved }: Props) {
  const notify = useToast();
  const [busy, setBusy] = useState(false);
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState(product?.imageUrl ?? "");
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(
    () => () => {
      if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  function chooseImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 4 * 1024 * 1024
    ) {
      notify(
        "error",
        "Choose another image",
        "Use a JPG, PNG, or WebP file no larger than 4 MB.",
      );
      event.target.value = "";
      return;
    }
    setImage(file);
    setPreview(URL.createObjectURL(file));
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const data: ProductInput = {
      name: String(form.get("name")).trim(),
      description: String(form.get("description")).trim(),
      category: String(form.get("category")).trim(),
      price: Number(form.get("price")),
      stock: Number(form.get("stock")),
      imageUrl: preview || null,
    };
    if (!data.name || !data.description || !data.category) {
      notify(
        "error",
        "Check product details",
        "Name, description, and category cannot be blank.",
      );
      return;
    }
    setBusy(true);
    let uploaded = "";
    try {
      if (image) {
        data.imageUrl = await productsApi.upload(image);
        uploaded = data.imageUrl;
      }
      const changes: ProductUpdate = product ? {} : { ...data };
      if (product) {
        for (const key of ["name", "description", "category"] as const) {
          if (data[key] !== product[key]) changes[key] = data[key];
        }
        if (data.imageUrl !== product.imageUrl) changes.imageUrl = data.imageUrl;
        if (data.price !== Number(product.price)) changes.price = data.price;
        if (data.stock !== product.stock) {
          changes.stock = data.stock;
          changes.expectedStock = product.stock;
        }
      }
      await productsApi.save(product?.id, changes);
      notify(
        "success",
        product ? "Product updated" : "Product created",
        "Your collection is up to date.",
      );
      window.dispatchEvent(new Event("products-updated"));
      onSaved();
    } catch (error) {
      notify("error", "Could not save product", getErrorMessage(error));
      if (axios.isAxiosError(error) && error.response?.status === 409) {
        window.dispatchEvent(new Event("products-updated"));
      }
      if (uploaded) {
        try { await productsApi.discardImage(uploaded); }
        catch { notify("error", "Image cleanup delayed", "The unused upload will be removed during the next image cleanup."); }
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      className="mb-7 rounded-lg border border-[#d6dfca] bg-surface p-5 md:p-7"
      aria-labelledby="product-form-heading"
    >
      <div className="mb-6 flex items-center justify-between gap-5 [&_h2]:mt-2.5 [&_h2]:font-[Georgia] [&_h2]:text-[23px] md:[&_h2]:text-[27px]">
        <div>
          <span className="text-[9px] leading-relaxed font-semibold tracking-[1.6px] text-muted">
            PRODUCT DETAILS
          </span>
          <h2 id="product-form-heading">
            {product ? "Edit this piece." : "Something new for the collection."}
          </h2>
        </div>
        <button
          className="button-icon"
          disabled={busy}
          onClick={onClose}
          aria-label="Close product form"
        >
          <X size={20} />
        </button>
      </div>
      <form onSubmit={save}>
        <fieldset
          disabled={busy}
          className="product-form-fields"
        >
          <label>
            Product name
            <input
              name="name"
              defaultValue={product?.name}
              required
              maxLength={150}
              placeholder="Give your product a name"
            />
          </label>
          <label>
            Category
            <input
              name="category"
              defaultValue={product?.category}
              required
              maxLength={100}
              placeholder="e.g. Home & living"
            />
          </label>
          <label>
            Price (USD)
            <input
              name="price"
              type="number"
              defaultValue={product?.price}
              required
              min="0"
              max="99999999.99"
              step="0.01"
              placeholder="0.00"
            />
          </label>
          <label>
            Stock quantity
            <input
              name="stock"
              type="number"
              defaultValue={product?.stock ?? 0}
              required
              min="0"
              max="2147483647"
              step="1"
            />
          </label>
          <div className="col-span-full min-w-0 [&>span]:mb-2.5 [&>span]:block [&>span]:text-[11px] [&>span]:text-[#687c57] [&_small]:ml-1.5 [&_small]:text-[9px] [&_small]:text-[#97a189]">
            <span>
              Product image <small>Optional</small>
            </span>
            <div className="flex min-w-0 flex-wrap items-center gap-5 rounded-lg border border-dashed border-[#c8d3bb] bg-[#f5f7ef] p-4 md:p-5 [&>img]:h-28 [&>img]:w-24 [&>img]:rounded [&>img]:object-cover">
              {preview && <img src={resolveImageUrl(preview)} alt="Product preview" />}
              <label className="product-image-picker">
                <ImagePlus size={24} strokeWidth={1.4} />
                <strong>
                  {preview
                    ? "Choose a different image"
                    : "Choose a product image"}
                </strong>
                <span>{image?.name || "JPG, PNG or WebP · Up to 4 MB"}</span>
                <input
                  ref={fileInput}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  aria-label="Upload product image"
                  onChange={chooseImage}
                />
              </label>
              {preview && (
                <button
                  type="button"
                  className="flex items-center gap-1 rounded bg-transparent px-2 py-1.5 text-[10px] text-[#a6755b]"
                  onClick={() => {
                    setImage(null);
                    setPreview("");
                    if (fileInput.current) fileInput.current.value = "";
                  }}
                >
                  <X size={13} /> Remove image
                </button>
              )}
            </div>
          </div>
          <label className="col-span-full">
            Description
            <textarea
              name="description"
              defaultValue={product?.description}
              required
              maxLength={5000}
              rows={3}
              placeholder="Tell the story of this piece…"
            />
          </label>
          <div className="flex flex-wrap justify-end gap-3 col-span-full">
            <button
              className="button-secondary"
              type="button"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              className="button-primary"
              type="submit"
            >
              {busy && (
                <LoaderCircle
                  size={16}
                  className="animate-spin motion-reduce:animate-none"
                />
              )}
              {busy ? "Saving…" : product ? "Save changes" : "Create product"}
            </button>
          </div>
        </fieldset>
      </form>
    </section>
  );
}
