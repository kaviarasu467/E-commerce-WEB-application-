import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios.js";
import { useCart } from "../context/CartContext.jsx";

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data);
      } catch (err) {
        setError(err.response?.data?.message || "Product not found");
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  if (error) return <p className="max-w-6xl mx-auto px-5 py-8 text-red-500">{error}</p>;
  if (!product) return <p className="max-w-6xl mx-auto px-5 py-8 text-gray-500">Loading...</p>;

  return (
    <div className="max-w-6xl mx-auto px-5 py-8">
      <button onClick={() => navigate(-1)} className="text-sm text-gray-500 hover:text-ink mb-6">
        ← Back
      </button>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="rounded-xl overflow-hidden bg-gray-100 aspect-[4/3]">
          <img
            src={product.imageUrl || "https://placehold.co/600x450?text=No+Image"}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-brand-600 font-semibold">{product.category}</p>
          <h1 className="text-3xl font-bold text-ink mt-1">{product.name}</h1>
          <p className="text-2xl font-bold text-ink mt-4">${product.price.toFixed(2)}</p>
          <p className="text-gray-600 mt-4 leading-relaxed">{product.description}</p>

          <p className="text-sm mt-4 text-gray-500">
            {product.countInStock > 0 ? `${product.countInStock} in stock` : "Out of stock"}
          </p>

          {product.countInStock > 0 && (
            <div className="flex items-center gap-3 mt-6">
              <input
                type="number"
                min={1}
                max={product.countInStock}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Math.min(product.countInStock, Number(e.target.value))))}
                className="w-20 border border-gray-300 rounded-lg px-3 py-2"
              />
              <button
                onClick={handleAddToCart}
                className="bg-brand-500 hover:bg-brand-600 text-ink font-semibold px-6 py-2 rounded-lg transition-colors"
              >
                {added ? "Added ✓" : "Add to cart"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
