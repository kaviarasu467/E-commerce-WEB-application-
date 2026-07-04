import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const Cart = () => {
  const { cartItems, updateQuantity, removeFromCart, itemsPrice } = useCart();
  const { userInfo } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!userInfo) {
      navigate("/login", { state: { from: "/checkout" } });
    } else {
      navigate("/checkout");
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-5 py-16 text-center">
        <h1 className="text-2xl font-bold text-ink mb-2">Your cart is empty</h1>
        <p className="text-gray-500 mb-6">Add some products to get started.</p>
        <Link to="/" className="bg-ink text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-black transition-colors">
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-5 py-8">
      <h1 className="text-2xl font-bold text-ink mb-6">Your cart</h1>

      <div className="space-y-4">
        {cartItems.map((item) => (
          <div key={item.productId} className="flex items-center gap-4 bg-white border border-gray-200 rounded-xl p-4">
            <img
              src={item.imageUrl || "https://placehold.co/100x100?text=No+Image"}
              alt={item.name}
              className="w-20 h-20 object-cover rounded-lg"
            />
            <div className="flex-1">
              <p className="font-semibold text-ink">{item.name}</p>
              <p className="text-gray-500 text-sm">${item.price.toFixed(2)} each</p>
            </div>
            <input
              type="number"
              min={1}
              max={item.countInStock}
              value={item.quantity}
              onChange={(e) => updateQuantity(item.productId, Math.max(1, Math.min(item.countInStock, Number(e.target.value))))}
              className="w-16 border border-gray-300 rounded-lg px-2 py-1 text-center"
            />
            <p className="w-20 text-right font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
            <button
              onClick={() => removeFromCart(item.productId)}
              className="text-red-500 text-sm hover:underline"
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      <div className="mt-8 bg-white border border-gray-200 rounded-xl p-6 flex items-center justify-between">
        <div>
          <p className="text-gray-500 text-sm">Subtotal</p>
          <p className="text-2xl font-bold text-ink">${itemsPrice.toFixed(2)}</p>
        </div>
        <button
          onClick={handleCheckout}
          className="bg-brand-500 hover:bg-brand-600 text-ink font-semibold px-6 py-3 rounded-lg transition-colors"
        >
          Proceed to checkout
        </button>
      </div>
    </div>
  );
};

export default Cart;
