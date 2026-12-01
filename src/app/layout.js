import { Bricolage_Grotesque, Inter } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/cart/CartProvider";
import { Navbar } from "@/components/Navbar";
import { getSession } from "@/lib/supabase/server";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display" });
const body = Inter({ subsets: ["latin"], variable: "--font-body" });

export const metadata = {
  title: { default: "Coconut — order from the canteen", template: "%s · Coconut" },
  description:
    "Browse the menu, order ahead and track your food live. Built for Hacksagon by team Food4Code.",
};

export default async function RootLayout({ children }) {
  const { user, profile } = await getSession();

  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="min-h-screen bg-cream font-body text-ink antialiased">
        <CartProvider>
          <Navbar
            user={user ? { email: user.email, name: profile?.full_name || "" } : null}
            isAdmin={profile?.role === "admin"}
          />
          <main>{children}</main>
        </CartProvider>
      </body>
    </html>
  );
}
