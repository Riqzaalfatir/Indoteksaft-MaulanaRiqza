import { FiSearch, FiShoppingCart, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import React, { useEffect, useMemo, useState } from "react";
import { apiGet } from "../api.js";

function useDebounced(value, ms) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

export default function Products({ onAdd }) {
  const [q, setQ] = useState("");
  const dq = useDebounced(q, 300);

  const [page, setPage] = useState(1);
  const limit = 5;

  const [state, setState] = useState({ loading: true, error: null, data: [], meta: null });

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null }));
    apiGet(`/products?page=${page}&limit=${limit}&q=${encodeURIComponent(dq)}`)
      .then((res) => {
        if (cancelled) return;
        setState({ loading: false, error: null, data: res.data || [], meta: res.meta || null });
      })
      .catch((err) => {
        if (cancelled) return;
        setState((s) => ({ ...s, loading: false, error: err }));
      });
    return () => { cancelled = true; };
  }, [dq, page]);

  const totalPages = useMemo(() => {
    const total = state.meta?.total ?? 0;
    return Math.max(1, Math.ceil(total / limit));
  }, [state.meta]);

return (
<div>
  <div className="flex items-center justify-between mb-6 gap-4">
    <div className="relative w-full">
      <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
      <input
        placeholder="Search product..."
        value={q}
        onChange={(e) => { setPage(1); setQ(e.target.value); }}
        className="w-full border border-gray-300 rounded-md pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-900"/>
    </div>
    <div className="flex gap-2 shrink-0">
      <button
        onClick={() => setPage((p) => Math.max(1, p - 1))}
        disabled={page <= 1}
        className="flex items-center gap-1 px-3 py-2 text-xs border rounded-md bg-white hover:bg-gray-50 disabled:opacity-40">
        <FiChevronLeft size={14}/> Prev
      </button>
      <button
        onClick={() => setPage((p) => p + 1)}
        disabled={page >= totalPages}
        className="flex items-center gap-1 px-3 py-2 text-xs border rounded-md bg-white hover:bg-gray-50 disabled:opacity-40">
        Next <FiChevronRight size={14}/>
      </button>
    </div>
  </div>

  {state.loading && (
    <div className="text-sm text-gray-500 mb-4">Loading products...</div>
  )}

  {state.error && (
    <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-4 rounded-md mb-4">
      Error: {JSON.stringify(state.error?.data || state.error)}
    </div>
  )}

  <div className="grid grid-cols-2 gap-4">
    {state.data.map((p) => (
      <div
        key={p.id}
        className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition">
        <div className="font-medium mb-1">{p.name}</div>
        <div className="text-sm text-gray-600 mb-1">
          Rp {Number(p.price).toLocaleString("id-ID")}
        </div>
        <div className="text-xs text-gray-400 mb-3">
          Stock: {p.stock}
        </div>
        <button
          onClick={() =>
            onAdd({ id: p.id, name: p.name, price: p.price })}
          disabled={p.stock <= 0}
          className="w-full mt-2 py-2 text-sm rounded-md border bg-gray-900 text-white hover:bg-black disabled:bg-gray-300 flex items-center justify-center gap-2">
          <FiShoppingCart size={14}/>
          Add to cart
        </button>
      </div>
    ))}
  </div>
  <div className="mt-6 text-xs text-gray-400 text-center">
    Page {page} of {totalPages}
  </div>
</div>
  );
}
