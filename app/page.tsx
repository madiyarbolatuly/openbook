"use client";

import React, { useCallback, useMemo, useRef, useState } from "react";

type Product = {
  id: number;
  brandName?: string;
  agskCode?: string;
  productName?: string;
  uom?: string;
  priceExVat?: number;
  priceIncVat?: number;
};

export default function Page() {
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Product[]>([]);
  const abortRef = useRef<AbortController | null>(null);

  // cancel previous request and start new one
  const search = useCallback(
    async (ev?: React.FormEvent) => {
      ev?.preventDefault();
      if (!q.trim()) return;

      // cancel previous
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;

      setLoading(true);
      try {
        const url = `/api/products/search?q=${encodeURIComponent(q)}`;
        const res = await fetch(url, { signal: ctrl.signal, cache: "no-store" });

        if (!res.ok) {
          // show server error
          const txt = await res.text().catch(() => res.statusText);
          console.error("API error:", res.status, txt);
          setResults([]);
          return;
        }

        const data = await res.json();
        setResults(Array.isArray(data) ? data : []);
      } catch (err: any) {
        if (err.name === "AbortError") {
          // request was aborted; ignore
        } else {
          console.error("Fetch error:", err);
          setResults([]);
          // optional: show friendly UI message instead of alert
          alert("API error. See console.");
        }
      } finally {
        setLoading(false);
      }
    },
    [q]
  );

  const fmt = useCallback((n?: number) => (typeof n === "number" ? n.toLocaleString("ru-RU") : "—"), []);

  const empty = results.length === 0;

  return (
    <main className="min-h-screen bg-slate-100">
      <div className="mx-auto flex items-center gap-3 max-w-6xl px-5 py-3">
        {/* public/ -> use absolute path */}
        {/* Using next/image gives optimization (uncomment if you want) */}
        {/* <Image src="/logo.png" alt="logo" width={140} height={44} draggable={false} /> */}
        <img src="/logo.png" alt="logo" className="h-14 w-auto select-none" draggable={false} />
      </div>

      <div className="mx-auto max-w-6xl px-5 py-8">
        <h1 className="mb-4 text-2xl font-semibold text-slate-900">Поиск товаров</h1>

        <form onSubmit={search} className="flex gap-2" role="search" aria-label="Product search">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Введите артикул, например 541-801-1904"
            className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Search query"
            name="q"
            autoComplete="off"
          />
          <button
            type="submit"
            disabled={loading || !q.trim()}
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            aria-disabled={loading || !q.trim()}
          >
            {loading ? "Загрузка…" : "Поиск"}
          </button>
        </form>

        <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow">
          <div className="overflow-x-auto">
            <table className="w-full table-fixed text-sm" role="table">
              <thead>
                <tr className="bg-slate-900 text-slate-100">
                  <th className="w-[44%] p-3 text-left font-semibold">Продукция</th>
                  <th className="w-[12%] p-3 text-left font-semibold">Бренд</th>
                  <th className="w-[18%] p-3 text-left font-semibold">Код АГСК</th>
                  <th className="w-[8%]  p-3 text-left font-semibold">ЕИ</th>
                  <th className="w-[9%]  p-3 text-left font-semibold">Цена без НДС</th>
                  <th className="w-[9%]  p-3 text-left font-semibold">Цена  НДС</th>
                </tr>
              </thead>
              <tbody className="text-slate-800">
                {empty ? (
                  <tr>
                    <td className="p-4 text-slate-500" colSpan={6}>
                      Нет результатов. Введите код и нажмите поиск.
                    </td>
                  </tr>
                ) : (
                  results.map((p, idx) => (
                    <tr
                      key={`${p.id}-${idx}`}
                      className={`border-t border-slate-200 ${idx % 2 ? "bg-slate-50" : "bg-white"} hover:bg-slate-100/60`}
                    >
                      <td className="p-3">
                        <div className="line-clamp-2 font-medium text-slate-900">{p.productName ?? "—"}</div>
                      </td>
                      <td className="p-3">{p.brandName ?? "—"}</td>
                      <td className="p-3">
                        <span className="text-blue-600 underline underline-offset-2 hover:text-blue-700">
                          {p.agskCode ?? "—"}
                        </span>
                      </td>
                      <td className="p-3">{p.uom ?? "—"}</td>
                      <td className="p-3 tabular-nums">{fmt(p.priceExVat)}</td>
                      <td className="p-3 tabular-nums">{fmt(p.priceIncVat)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}
