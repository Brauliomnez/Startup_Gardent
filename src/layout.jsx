// layout.jsx
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Home, Package, ShoppingBag, Users, Sparkles } from "lucide-react";

export default function Layout({ children, currentPageName }) {
  const location = useLocation();

  // Don't show navigation on Welcome page
  if (currentPageName === "Welcome") {
    return <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50">{children}</div>;
  }

  const navItems = [
    { name: "Dashboard", icon: Home, url: createPageUrl("Dashboard") },
    { name: "Products", icon: Package, url: createPageUrl("Products") },
    { name: "Sales", icon: ShoppingBag, url: createPageUrl("RecordSale") },
    { name: "Customers", icon: Users, url: createPageUrl("Customers") },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 pb-20">
      <style>{`
        :root {
          --primary: #f97316;
          --primary-dark: #ea580c;
          --success: #22c55e;
          --warning: #f59e0b;
          --background: #fffbf5;
        }
      `}</style>

      {/* Main Content */}
      <main className="min-h-screen">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-orange-100 shadow-lg z-50">
        <div className="max-w-lg mx-auto px-4">
          <div className="flex justify-around items-center py-3">
            {navItems.map((item) => {
              const isActive = location.pathname === item.url;
              return (
                <Link
                  key={item.name}
                  to={item.url}
                  className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all ${
                    isActive
                      ? "bg-orange-100 text-orange-600"
                      : "text-gray-500 hover:text-orange-500"
                  }`}
                >
                  <item.icon className={`w-6 h-6 ${isActive ? "scale-110" : ""}`} />
                  <span className="text-xs font-medium">{item.name}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
}