"use client";

import { ChangeEvent, FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type CategoryOption = { id: string; name: string };
const sizesForCategory = (categoryName: string) => /bra|set/i.test(categoryName) ? ["32", "34", "36", "38", "40", "42"] : ["XS", "S", "M", "L", "XL", "XXL"];
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

export default function ProductCreateForm({ categories }: { categories: CategoryOption[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [sku, setSku] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [compareAtPrice, setCompareAtPrice] = useState("");
  const [sizes, setSizes] = useState(() => sizesForCategory(categories.find((category) => category.id === (categories[0]?.id ?? ""))?.name ?? "").join(", "));
  const [colors, setColors] = useState("Black, Nude");
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");\n  const [imageInputKey, setImageInputKey] = useState(0);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  function updateName(value: string) {
    setName(value);
    setSlug(value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
  }

  function chooseImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setMessage("");
    if (!file) { setImage(null); setImagePreview(""); return; }
    if (!file.type.startsWith("image/")) { setMessage("Please choose an image file."); event.target.value = ""; return; }
    if (file.size > MAX_IMAGE_SIZE) { setMessage("Image must be 10 MB or smaller."); event.target.value = ""; return; }
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
  }

  async function uploadImage(file: File): Promise<string> {
    const signatureResponse = await fetch("/api/admin/products/upload-signature", { method: "POST" });
    const signature = await signatureResponse.json();
    if (!signatureResponse.ok) throw new Error(signature.error || "Image upload is not configured yet.");
    const data = new FormData();
    data.append("file", file);
    data.append("api_key", signature.apiKey);
    data.append("timestamp", String(signature.timestamp));
    data.append("folder", signature.folder);
    data.append("signature", signature.signature);
    const uploadResponse = await fetch("https://api.cloudinary.com/v1_1/" + signature.cloudName + "/image/upload", { method: "POST", body: data });
    const uploaded = await uploadResponse.json();
    if (!uploadResponse.ok || typeof uploaded.secure_url !== "string") throw new Error(uploaded.error?.message || "Image upload failed. Please try again.");
    return uploaded.secure_url;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    const sizeList = [...new Set(sizes.split(",").map((value) => value.trim()).filter(Boolean))];
    const colorList = [...new Set(colors.split(",").map((value) => value.trim()).filter(Boolean))];
    const skuPrefix = sku.trim().toUpperCase().replace(/[^A-Z0-9-]+/g, "-");
    if (!image) { setMessage("Please select a product image before creating the product."); setBusy(false); return; }
    if (!skuPrefix || sizeList.length === 0 || colorList.length === 0) {
      setMessage("Enter a SKU prefix and at least one size and colour.");
      setBusy(false);
      return;
    }
    const sellingPrice = Number(price);
    const regularPrice = compareAtPrice.trim() ? Number(compareAtPrice) : undefined;
    if (!Number.isSafeInteger(sellingPrice) || sellingPrice < 1 || (regularPrice !== undefined && (!Number.isSafeInteger(regularPrice) || regularPrice <= sellingPrice))) {
      setMessage("Sale price must be valid, and regular price must be higher than sale price.");
      setBusy(false);
      return;
    }
    const variants = sizeList.flatMap((size) => colorList.map((color) => ({
      sku: skuPrefix + "-" + size.toUpperCase().replace(/[^A-Z0-9]+/g, "-") + "-" + color.toUpperCase().replace(/[^A-Z0-9]+/g, "-"),
      size, color, stockQuantity: 0,
    })));
    try {
      setMessage("Uploading product image…");
      const imageUrl = await uploadImage(image);
      setMessage("Saving product…");
      const response = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, slug, sku: skuPrefix, categoryId, description, price: sellingPrice, imageUrl, ...(regularPrice ? { compareAtPrice: regularPrice } : {}), isActive: true, isFeatured: false, variants }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Product could not be created.");
      setMessage("Product created with image and zero stock. Enter verified inventory below.");
      setName(""); setSlug(""); setSku(""); setDescription(""); setPrice(""); setCompareAtPrice(""); setImage(null); setImagePreview(""); setImageInputKey((key) => key + 1);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Product could not be created.");
    } finally { setBusy(false); }
  }

  return <details className="admin-create-product"><summary>＋ Add a product</summary><form onSubmit={submit}>
    <div className="admin-form-grid">
      <label>Product name<input required minLength={2} value={name} onChange={(e) => updateName(e.target.value)} /></label>
      <label>URL slug<input required value={slug} onChange={(e) => setSlug(e.target.value)} /></label>
      <label>Product SKU prefix<input required value={sku} onChange={(e) => setSku(e.target.value.toUpperCase())} placeholder="ZAA-NEW-001" /></label>
      <label>Category<select required value={categoryId} onChange={(e) => { const nextCategoryId = e.target.value; setCategoryId(nextCategoryId); setSizes(sizesForCategory(categories.find((category) => category.id === nextCategoryId)?.name ?? "").join(", ")); }}>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
      <label>Sale price (PKR)<input required type="number" min="1" value={price} onChange={(e) => setPrice(e.target.value)} /></label>
      <label>Regular price (PKR) <span>Optional</span><input type="number" min="1" value={compareAtPrice} onChange={(e) => setCompareAtPrice(e.target.value)} placeholder="Original price before discount" /></label>
      <label>Sizes, comma separated<input required value={sizes} onChange={(e) => setSizes(e.target.value)} /><span>{/bra|set/i.test(categories.find((category) => category.id === categoryId)?.name ?? "") ? "Suggested bra/set sizes: 32, 34, 36, 38, 40, 42" : "Suggested clothing/panty sizes: XS, S, M, L, XL, XXL"}</span></label>
      <label>Colours, comma separated<input required value={colors} onChange={(e) => setColors(e.target.value)} /></label>
    </div>
    <div className="admin-full-label"><span className="admin-upload-label">Product image <span>Required · JPG, PNG, WebP, GIF · Maximum 10 MB</span></span><div className="admin-image-picker"><input key={imageInputKey} id="admin-product-image" className="admin-image-input" required={!image} type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={chooseImage} /><label className="admin-image-upload-button" htmlFor="admin-product-image"><span aria-hidden="true">↑</span>{image ? "Change image" : "Choose product image"}</label><span className="admin-image-file-name">{image ? image.name : "No image selected"}</span></div>{imagePreview && <img className="admin-product-image-preview" src={imagePreview} alt="Selected product preview" />}</div>
    <label className="admin-full-label">Description<textarea required minLength={10} value={description} onChange={(e) => setDescription(e.target.value)} /></label>
    <p>Choose an image from your phone or computer. Every size/colour combination is created with stock quantity zero. Add only physically verified stock after creating the product.</p>
    <button disabled={busy || categories.length === 0}>{busy ? "PLEASE WAIT…" : "CREATE PRODUCT"}</button>
    {message && <small role="status">{message}</small>}
  </form></details>;
}
