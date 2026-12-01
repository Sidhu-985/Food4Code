import { Bricolage_Grotesque, Inter } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/cart/CartProvider";
import { Navbar } from "@/components/Navbar";
import { getSession } from "@/lib/supabase/server";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { ConnectionStatus } from "@/components/network/ConnectionStatus";
import { NavigationProgress } from "@/components/network/NavigationProgress";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display" });
const body = Inter({ subsets: ["latin"], variable: "--font-body" });

export const metadata = {
  title: { default: "Coconut — order from the canteen", template: "%s · Coconut" },
  description:
    "Browse the menu, order ahead and track your food live. Built for Hacksagon by team Food4Code.",
};

export default async function RootLayout({ children }) {
  const { user, profile } = await getSession();
  // Staff can choose to browse as a customer; this is only a display preference.
  const viewAsCustomer = (await cookies()).get("coconut_view")?.value === "customer";

  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="min-h-screen bg-cream font-body text-ink antialiased">
        <Suspense fallback={null}>
          <NavigationProgress />
        </Suspense>
        <CartProvider>
          <Navbar
            user={user ? { email: user.email, name: profile?.full_name || "" } : null}
            isAdmin={profile?.role === "admin"}
            viewAsCustomer={viewAsCustomer}
          />
          <ConnectionStatus />
          <main>{children}</main>
        </CartProvider>
      </body>
    </html>
  );
}
