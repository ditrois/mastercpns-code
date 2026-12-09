"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";

type MenuItem = {
  href?: string;
  label: string;
  className?: string;
  action?: () => void;
  testId?: string;
};

export function HamburgerMenu({
  items,
  keluarAction,
  displayName,
}: {
  items: MenuItem[];
  keluarAction: () => Promise<void>;
  displayName: string;
}) {
  const [buka, setBuka] = useState(false);

  return (
    <div className="relative md:hidden">
      <button
        type="button"
        onClick={() => setBuka((v) => !v)}
        aria-label="Menu"
        className="flex h-9 w-9 flex-col items-center justify-center gap-1.5 rounded-xl"
      >
        <span
          className={cn(
            "block h-0.5 w-5 bg-duo-text transition-transform duration-200",
            buka && "translate-y-2 rotate-45",
          )}
        />
        <span
          className={cn(
            "block h-0.5 w-5 bg-duo-text transition-opacity duration-200",
            buka && "opacity-0",
          )}
        />
        <span
          className={cn(
            "block h-0.5 w-5 bg-duo-text transition-transform duration-200",
            buka && "-translate-y-2 -rotate-45",
          )}
        />
      </button>

      {buka && (
        <>
          <div
            className="fixed inset-0 z-30"
            onClick={() => setBuka(false)}
          />
          <div className="absolute right-0 top-11 z-40 min-w-48 rounded-2xl border-2 border-duo-gray bg-white py-2 shadow-lg">
            <p className="border-b border-duo-gray/40 px-4 py-2 text-xs font-bold text-duo-muted">
              {displayName}
            </p>
            {items.map((item, i) =>
              item.href ? (
                <Link
                  key={i}
                  href={item.href}
                  data-testid={item.testId}
                  onClick={() => setBuka(false)}
                  className={cn(
                    "block px-4 py-2.5 text-sm font-bold",
                    item.className ?? "text-duo-text hover:bg-duo-gray/30",
                  )}
                >
                  {item.label}
                </Link>
              ) : (
                <form key={i} action={keluarAction}>
                  <button
                    type="submit"
                    data-testid={item.testId}
                    className={cn(
                      "w-full px-4 py-2.5 text-left text-sm font-bold",
                      item.className ?? "text-duo-red hover:bg-duo-gray/30",
                    )}
                  >
                    {item.label}
                  </button>
                </form>
              ),
            )}
          </div>
        </>
      )}
    </div>
  );
}
