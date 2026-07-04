import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios.js";

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800",
  processing: "bg-blue-100 text-blue-800",
  shipped: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

const steps = ["pending", "processing", "shipped", "delivered"];

const OrderDetail = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const { data } = await api.get(`/orders/${id}`);
        setOrder(data);
      } catch (err) {
        setError(err.response?.data?.message || "Order not found");
      }
    };
    fetchOrder();
  }, [id]);

  if (error) return <p className="max-w-4xl mx-auto px-5 py-8 text-red-500">{error}</p>;
  if (!order) return <p className="max-w-4xl mx-auto px-5 py-8 text-gray-500">Loading...</p>;

  const currentStepIndex = steps.indexOf(order.status);

  return (
    <div className="max-w-4xl mx-auto px-5 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-ink">Order #{order._id.slice(-8)}</h1>
        <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${statusColors[order.status]}`}>
          {order.status}
        </span>
      </div>

      {order.status !== "cancelled" && (
        <div className="flex items-center mb-10">
          {steps.map((step, idx) => (
            <React.Fragment key={step}>
              <div className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                    idx <= currentStepIndex ? "bg-brand-500 text-ink" : "bg-gray-200 text-gray-400"
                  }`}
                >
                  {idx + 1}
                </div>
                <span className="text-xs mt-1 capitalize text-gray-500">{step}</span>
              </div>
              {idx < steps.length - 1 && (
                <div className={`flex-1 h-0.5 ${idx < currentStepIndex ? "bg-brand-500" : "bg-gray-200"}`} />
              )}
            </React.Fragment>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h2 className="font-semibold text-ink mb-2">Shipping address</h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            {order.shippingAddress.fullName}<br />
            {order.shippingAddress.address}<br />
            {order.shippingAddress.city}, {order.shippingAddress.postalCode}<br />
            {order.shippingAddress.country}
          </p>
          <h2 className="font-semibold text-ink mt-6 mb-2">Payment method</h2>
          <p className="text-sm text-gray-600">{order.paymentMethod}</p>
        </div>

        <div>
          <h2 className="font-semibold text-ink mb-2">Items</h2>
          <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-2">
            {order.items.map((item) => (
              <div key={item.product} className="flex justify-between text-sm">
                <span>{item.name} × {item.quantity}</span>
                <span>${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
            <hr />
            <div className="flex justify-between text-sm text-gray-600">
              <span>Subtotal</span><span>${order.itemsPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-600">
              <span>Shipping</span><span>${order.shippingPrice.toFixed(2)}</span>
            </div>
            <hr />
            <div className="flex justify-between font-bold">
              <span>Total</span><span>${order.totalPrice.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
