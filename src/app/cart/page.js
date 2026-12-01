import { CartView } from "@/components/cart/CartView";
import { getSession } from "@/lib/supabase/server";

export const metadata = { title: "Your bag" };

export default async function CartPage() {
  const { user } = await getSession();
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-display text-4xl font-bold tracking-tight">Your bag</h1>
      <CartView signedIn={Boolean(user)} />
    </div>
  );
}
