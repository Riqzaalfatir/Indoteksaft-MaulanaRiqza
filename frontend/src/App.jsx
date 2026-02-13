import React, { useMemo, useReducer, useState } from "react";
import Products from "./pages/Products.jsx";
import Cart from "./pages/Cart.jsx";
import { FiShoppingCart, FiGrid, FiPackage } from "react-icons/fi";

function cartReducer(state, action) {
  switch (action.type) {
    case "add": {
      const existing = state.items.find((i) => i.id === action.item.id);
      if (existing) {
        return {
          ...state,
          items: state.items.map((i) =>
            i.id === action.item.id ? { ...i, qty: i.qty + 1 } : i
          )
        };
      }
      return { ...state, items: [...state.items, { ...action.item, qty: 1 }] };
    }
    case "setQty": {
      return {
        ...state,
        items: state.items
          .map((i) => (i.id === action.id ? { ...i, qty: action.qty } : i))
          .filter((i) => i.qty > 0)
      };
    }
    case "remove":
      return { ...state, items: state.items.filter((i) => i.id !== action.id) };
    case "clear":
      return { items: [] };
    default:
      return state;
  }
}

export default function App() {
  const [page, setPage] = useState("products");
  const [cart, dispatch] = useReducer(cartReducer, { items: [] });

  const total = useMemo(
    () => cart.items.reduce((sum, i) => sum + i.price * i.qty, 0),
    [cart.items]
  );

return (
<div className="min-h-screen bg-white text-gray-900">
  <div className="max-w-4xl mx-auto px-6 py-10">
    <header className="flex items-center justify-between mb-8">
      <h1 className="text-3xl font-bold uppercase flex items-center gap-2">
        Mini Store
      </h1>
      <div className="flex items-center gap-3">
        <button
          onClick={() => setPage("products")}
          className={`flex items-center gap-2 px-4 py-2 rounded-sm border transition text-xs ${
            page === "products"
              ? "bg-gray-900 text-white border-gray-900"
              : "bg-white hover:bg-gray-50"
          }`}>
          <FiGrid size={14}/>
          Products
        </button>
        <button
          onClick={() => setPage("cart")}
          className={`flex items-center gap-2 px-4 py-2 text-xs rounded-sm border transition ${
            page === "cart"
              ? "bg-gray-900 text-white border-gray-900"
              : "bg-white hover:bg-gray-50"
          }`}>
          <FiShoppingCart size={14}/>
          Cart ({cart.items.length}) — Rp {total.toLocaleString("id-ID")}
        </button>
      </div>
    </header>
    <main className="bg-white border border-slate-200 shadow-xl rounded-lg p-6">
      {page === "products" && (
        <Products onAdd={(p) => dispatch({ type: "add", item: p })} />
      )}
      {page === "cart" && (
        <Cart
          cart={cart}
          dispatch={dispatch}
          total={total}
          onBack={() => setPage("products")}/>
      )}
    </main>
  </div>
</div>
  );
}
