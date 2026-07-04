import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios.js";
import { useCart } from "../context/CartContext.jsx";

const Checkout = () => {
  const { cartItems, itemsPrice, clearCart } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: "",
    address: "",
    city: "",
    postalCode: "",
    country: "",
  });
  const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const shippingPrice = itemsPrice > 100 ? 0 : 10;
  const totalPrice = itemsPrice + shippingPrice;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const items = cartItems.map((item) => ({ productId: item.productId, quantity: item.quantity }));
      const { data } = await api.post("/orders", { items, shippingAddress: form, paymentMethod });
      clearCart();
      navigate(`/orders/${data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to place order");
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return <p className="max-w-3xl mx-auto px-5 py-16 text-gray-500">Your cart is empty.</p>;
  }

  return (
    <div className="max-w-4xl mx-auto px-5 py-8 grid grid-cols-1 md:grid-cols-2 gap-10">
      <div>
        <h1 className="text-2xl font-bold text-ink mb-6">Shipping details</h1>
        {error && <p className="text-red-500 mb-4 text-sm">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input name="fullName" placeholder="Full name" required value={form.fullName} onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500" />
          <input name="address" placeholder="Street address" required value={form.address} onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500" />
          <div className="grid grid-cols-2 gap-3">
            <input name="city" placeholder="City" required value={form.city} onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500" />
            <input name="postalCode" placeholder="Postal code" required value={form.postalCode} onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500" />
          </div>
          <input name="country" placeholder="Country" required value={form.country} onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500" />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Payment method</label>
            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500">
              <option>Cash on Delivery</option>
              <option>Card on Delivery</option>
              <option>Bank Transfer</option>
            </select>
          </div>

          <button type="submit" disabled={loading}
            className="w-full bg-brand-500 hover:bg-brand-600 text-ink font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-50">
            {loading ? "Placing order..." : "Place order"}
          </button>
        </form>
      </div>

      <div>
        <h2 className="text-xl font-bold text-ink mb-4">Order summary</h2>
        <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
          {cartItems.map((item) => (
            <div key={item.productId} className="flex justify-between text-sm">
              <span>{item.name} × {item.quantity}</span>
              <span>${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
          <hr />
          <div className="flex justify-between text-sm text-gray-600">
            <span>Subtotal</span><span>${itemsPrice.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm text-gray-600">
            <span>Shipping</span><span>{shippingPrice === 0 ? "Free" : `$${shippingPrice.toFixed(2)}`}</span>
          </div>
          <hr />
          <div className="flex justify-between font-bold text-lg">
            <span>Total</span><span>${totalPrice.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
