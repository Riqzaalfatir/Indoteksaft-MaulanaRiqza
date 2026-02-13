import React, { useMemo, useState } from "react";
import { apiPost } from "../api.js";
import {
  HiOutlineArrowLeft,
  HiOutlineTrash,
  HiOutlineMinus,
  HiOutlinePlus,
  HiOutlineShoppingBag
} from "react-icons/hi";


export default function Cart({ cart, dispatch, total, onBack }) {
  const [customerName, setCustomerName] = useState("");
  const [checkout, setCheckout] = useState({ loading: false, error: null, success: null });

  const itemsPayload = useMemo(() => cart.items.map((i) => ({ product_id: i.id, qty: i.qty })), [cart.items]);

  async function onCheckout() {
  if (customerName.trim().length < 2) {
    alert("Nama minimal 2 karakter");
    return;
  }

  setCheckout({ loading: true, error: null, success: null });
  try {
    const res = await apiPost("/orders", {
      customer_name: customerName,
      items: itemsPayload,
    });
    setCheckout({ loading: false, error: null, success: res });
    setCustomerName(""); // reset input
    dispatch({ type: "clear" });
  } catch (err) {
    // ambil pesan error dari backend
    let msg = "Stok Barang Tidak Mencukupi";
    if (err?.error?.message) msg = err.error.message;
    else if (err?.message) msg = err.message;

    setCheckout({ loading: false, error: msg, success: null });
  }
}

return (
<div>
  <div className="flex items-center justify-between mb-8">
    <button
      onClick={onBack}
      className="flex items-center gap-2 text-sm text-gray-500 hover:text-black transition">
      <HiOutlineArrowLeft size={18}/>
      Back
    </button>
    <h2 className="text-lg font-semibold flex items-center gap-2">
      <HiOutlineShoppingBag size={20}/>
      Cart
    </h2>
  </div>

  {cart.items.length === 0 ? (
    <div className="text-sm text-gray-500">Cart masih kosong.</div>
  ) : (
    <div className="space-y-4">
      {cart.items.map((i) => (
        <div
          key={i.id}
          className="flex items-center justify-between border border-gray-200 rounded-lg px-4 py-4 bg-white shadow-sm">
          <div>
            <div className="font-medium">{i.name}</div>
            <div className="text-sm text-gray-500">
              Rp {Number(i.price).toLocaleString("id-ID")}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center border border-gray-300 rounded-md overflow-hidden">
              <button
                onClick={() => {
                  if (i.qty - 1 <= 0) {
                    dispatch({ type: "remove", id: i.id });
                  } else {
                    dispatch({ type: "setQty", id: i.id, qty: i.qty - 1 });
                  }
                }}
                className="px-3 py-2 hover:bg-gray-100 transition">
                <HiOutlineMinus size={16}/>
              </button>
              <div className="px-4 text-sm w-8 text-center">{i.qty}</div>
              <button
                onClick={() =>
                  dispatch({ type: "setQty", id: i.id, qty: i.qty + 1 })
                }
                className="px-3 py-2 hover:bg-gray-100 transition">
                <HiOutlinePlus size={16}/>
              </button>
            </div>
            <button
              onClick={() => dispatch({ type: "remove", id: i.id })}
              className="text-gray-400 hover:text-red-500 transition"
              title="Remove item">
              <HiOutlineTrash size={18}/>
            </button>
          </div>
        </div>
      ))}
    </div>
  )}
  <div className="flex justify-between items-center border-t mt-8 pt-6">
    <span className="text-sm text-gray-500">Total</span>
    <span className="text-lg font-semibold">
      Rp {total.toLocaleString("id-ID")}
    </span>
  </div>
  <div className="mt-8 max-w-md space-y-3">
    <div>
      <label className="text-sm text-gray-600">Customer name</label>
      <input
        value={customerName}
        onChange={(e) => setCustomerName(e.target.value)}
        placeholder="Nama pembeli"
        className="w-full mt-1 border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-black"
      />
    </div>
    <button
      onClick={onCheckout}
      disabled={
        checkout.loading ||
        cart.items.length === 0 ||
        customerName.trim().length < 2
      }
      className="w-full bg-black text-white py-2 rounded-md text-sm hover:bg-gray-900 disabled:bg-gray-300 flex items-center justify-center gap-2">
      <HiOutlineShoppingBag size={18}/>
      {checkout.loading ? "Processing..." : "Checkout"}
    </button>
    {checkout.error && (
      <div className="text-sm bg-red-50 border border-red-200 text-red-600 p-3 rounded-md">
        {checkout.error}
      </div>
    )}
    {checkout.success && (
      <div className="text-sm bg-green-50 border border-green-200 text-green-700 p-3 rounded-md">
        Success! Order ID: <b>{checkout.success.id}</b>
      </div>
    )}
  </div>
</div>
);
}
