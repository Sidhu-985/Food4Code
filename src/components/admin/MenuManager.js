"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { IconPencil, IconPlus, IconTrash } from "@tabler/icons-react";
import { Modal, ModalBody, ModalContent, ModalFooter, useModal } from "@/components/ui/animated-modal";
import { DishImage, VegMark } from "@/components/menu/DishImage";
import { createClient } from "@/lib/supabase/client";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

const CATEGORIES = ["Breakfast", "Meals", "Snacks", "Drinks", "Desserts"];
const EMPTY = { name: "", description: "", price: "", category: "Meals", is_veg: true, available: true, image_url: null };
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;

export function MenuManager(props) {
  return (
    <Modal>
      <MenuManagerInner {...props} />
    </Modal>
  );
}

function MenuManagerInner({ initialItems, restaurants, loadError }) {
  const [allItems, setItems] = useState(initialItems);
  const [restaurantId, setRestaurantId] = useState(
    () => restaurants.find((r) => r.slug === "coconut")?.id ?? restaurants[0]?.id
  );
  const items = allItems.filter((i) => i.restaurant_id === restaurantId);
  const [editing, setEditing] = useState(EMPTY);
  const [error, setError] = useState(loadError || "");
  const { setOpen } = useModal();

  function openEditor(item) {
    setEditing(item ?? EMPTY);
    setOpen(true);
  }

  async function toggleAvailable(item) {
    setError("");
    const { error: e } = await createClient()
      .from("menu_items")
      .update({ available: !item.available })
      .eq("id", item.id);
    if (e) return setError(e.message);
    setItems((list) => list.map((i) => (i.id === item.id ? { ...i, available: !i.available } : i)));
  }

  async function remove(item) {
    if (!confirm(`Delete "${item.name}" from the menu? Past orders keep their copy of the name and price.`)) return;
    setError("");
    const { error: e } = await createClient().from("menu_items").delete().eq("id", item.id);
    if (e) return setError(e.message);
    setItems((list) => list.filter((i) => i.id !== item.id));
  }

  function onSaved(saved) {
    setItems((list) => {
      const exists = list.some((i) => i.id === saved.id);
      return exists ? list.map((i) => (i.id === saved.id ? saved : i)) : [saved, ...list];
    });
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-tight">Edit menu</h1>
          {restaurants.length > 1 && (
            <label className="mt-3 flex items-center gap-2 text-sm">
              <span className="text-ink/60">Restaurant</span>
              <select
                value={restaurantId}
                onChange={(e) => setRestaurantId(Number(e.target.value))}
                className="h-10 rounded-full bg-white px-4 font-semibold ring-1 ring-ink/10 focus:outline-none focus:ring-2 focus:ring-coral/50"
              >
                {restaurants.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.emoji} {r.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <p className="mt-1 text-sm text-ink/60">
            {items.length} dishes · hidden dishes don&apos;t show on the menu
          </p>
        </div>
        <button
          onClick={() => openEditor(null)}
          className="flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-coral"
        >
          <IconPlus size={16} /> Add dish
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <ul className="mt-8 grid gap-3 md:grid-cols-2">
        <AnimatePresence initial={false}>
          {items.map((item) => (
            <motion.li
              key={item.id}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={cn(
                "flex items-center gap-4 rounded-3xl bg-white p-3 ring-1 ring-ink/5",
                !item.available && "opacity-60"
              )}
            >
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl">
                <DishImage dish={item} emojiClassName="text-2xl" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 font-semibold">
                  <VegMark isVeg={item.is_veg} />
                  <span className="truncate">{item.name}</span>
                </p>
                <p className="text-sm text-ink/50">
                  {item.category} · {formatPrice(item.price)}
                </p>
              </div>
              <label className="flex cursor-pointer items-center gap-2 text-xs text-ink/60">
                <span className="hidden sm:inline">{item.available ? "On menu" : "Hidden"}</span>
                <Switch checked={item.available} onChange={() => toggleAvailable(item)} label={`Show ${item.name} on menu`} />
              </label>
              <button
                onClick={() => openEditor(item)}
                className="grid h-9 w-9 place-items-center rounded-full hover:bg-ink/5"
                aria-label={`Edit ${item.name}`}
              >
                <IconPencil size={17} />
              </button>
              <button
                onClick={() => remove(item)}
                className="grid h-9 w-9 place-items-center rounded-full text-red-600 hover:bg-red-50"
                aria-label={`Delete ${item.name}`}
              >
                <IconTrash size={17} />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      <ModalBody className="md:max-w-xl">
        <DishForm key={editing.id ?? "new"} initial={editing} restaurantId={restaurantId} onSaved={onSaved} />
      </ModalBody>
    </>
  );
}

function Switch({ checked, onChange, label }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={cn("relative h-6 w-11 rounded-full transition", checked ? "bg-leaf" : "bg-ink/20")}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        className={cn("absolute top-1 h-4 w-4 rounded-full bg-white shadow", checked ? "right-1" : "left-1")}
      />
    </button>
  );
}

function DishForm({ initial, restaurantId, onSaved }) {
  const { setOpen } = useModal();
  const [form, setForm] = useState({ ...initial, price: initial.price === "" ? "" : String(initial.price) });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(initial.image_url);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const isNew = !initial.id;

  const set = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  function pickFile(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) return setError("Please choose an image file.");
    if (f.size > MAX_IMAGE_BYTES) return setError("Image must be under 3 MB.");
    setError("");
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  async function save(e) {
    e.preventDefault();
    const price = Number(form.price);
    if (!form.name.trim()) return setError("Give the dish a name.");
    if (!Number.isFinite(price) || price < 0) return setError("Enter a valid price.");

    setSaving(true);
    setError("");
    const supabase = createClient();
    try {
      let image_url = form.image_url ?? null;
      if (file) {
        const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
        const path = `${crypto.randomUUID()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from("menu-images")
          .upload(path, file, { contentType: file.type, cacheControl: "31536000" });
        if (upErr) throw upErr;
        image_url = supabase.storage.from("menu-images").getPublicUrl(path).data.publicUrl;
      }

      const row = {
        restaurant_id: initial.restaurant_id ?? restaurantId,
        name: form.name.trim(),
        description: form.description.trim(),
        price,
        category: form.category,
        is_veg: form.is_veg,
        available: form.available,
        image_url,
        // Credits belong to the stock photo; drop them when it is replaced or removed.
        ...(file || !image_url ? { image_credit: null, image_credit_url: null } : {}),
      };
      const query = isNew
        ? supabase.from("menu_items").insert(row)
        : supabase.from("menu_items").update(row).eq("id", initial.id);
      const { data, error: saveErr } = await query
        .select("id, restaurant_id, name, description, price, category, image_url, image_credit, image_credit_url, is_veg, available")
        .single();
      if (saveErr) throw saveErr;

      onSaved(data);
      setOpen(false);
    } catch (err) {
      setError(err.message || "Could not save the dish.");
    } finally {
      setSaving(false);
    }
  }

  const input =
    "h-11 w-full rounded-xl bg-cream px-3 text-sm outline-none ring-1 ring-ink/10 focus:ring-2 focus:ring-coral/50";

  return (
    <form onSubmit={save} className="flex flex-1 flex-col overflow-y-auto">
      <ModalContent className="gap-4">
        <h2 className="font-display text-2xl font-bold">{isNew ? "Add a dish" : `Edit ${initial.name}`}</h2>

        <div className="flex items-center gap-4">
          <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl">
            <DishImage dish={{ ...form, image_url: preview }} emojiClassName="text-3xl" />
          </div>
          <div className="flex flex-col gap-1 text-sm">
            <label className="cursor-pointer font-semibold text-coral hover:underline">
              {preview ? "Change photo" : "Upload photo"}
              <input type="file" accept="image/*" className="sr-only" onChange={pickFile} />
            </label>
            {preview && (
              <button
                type="button"
                className="text-left text-ink/50 hover:underline"
                onClick={() => {
                  setFile(null);
                  setPreview(null);
                  setForm((f) => ({ ...f, image_url: null }));
                }}
              >
                Remove photo
              </button>
            )}
            <span className="text-xs text-ink/40">JPG or PNG, under 3 MB</span>
          </div>
        </div>

        <label className="flex flex-col gap-1 text-sm font-medium">
          Name
          <input className={input} value={form.name} onChange={set("name")} maxLength={80} required />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Description
          <textarea
            className={cn(input, "h-20 resize-none py-2")}
            value={form.description}
            onChange={set("description")}
            maxLength={300}
          />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1 text-sm font-medium">
            Price (₹)
            <input
              className={input}
              type="number"
              min="0"
              step="0.5"
              inputMode="decimal"
              value={form.price}
              onChange={set("price")}
              required
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            Category
            <select className={input} value={form.category} onChange={set("category")}>
              {[...new Set([...CATEGORIES, form.category])].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="flex gap-6 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" className="h-4 w-4 accent-leaf" checked={form.is_veg} onChange={set("is_veg")} />
            Vegetarian
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              className="h-4 w-4 accent-leaf"
              checked={form.available}
              onChange={set("available")}
            />
            Show on menu
          </label>
        </div>
        {error && (
          <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}
      </ModalContent>
      <ModalFooter className="gap-2 bg-cream">
        <button type="button" onClick={() => setOpen(false)} className="rounded-full px-4 py-2 text-sm font-medium">
          Cancel
        </button>
        <button
          disabled={saving}
          className="rounded-full bg-ink px-5 py-2 text-sm font-semibold text-cream hover:bg-coral disabled:opacity-50"
        >
          {saving ? "Saving…" : isNew ? "Add dish" : "Save changes"}
        </button>
      </ModalFooter>
    </form>
  );
}
