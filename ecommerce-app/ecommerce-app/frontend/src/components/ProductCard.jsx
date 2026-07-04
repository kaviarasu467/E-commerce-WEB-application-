import React from "react";
import { Link } from "react-router-dom";

const ProductCard = ({ product }) => {
  return (
    <Link
      to={`/products/${product._id}`}
      className="group bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all"
    >
      <div className="aspect-[4/3] overflow-hidden bg-gray-100">
        <img
          src={product.imageUrl || "https://placehold.co/400x300?text=No+Image"}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>
      <div className="p-4">
        <p className="text-xs uppercase tracking-wide text-brand-600 font-semibold">{product.category}</p>
        <h3 className="font-display font-bold text-ink mt-1 truncate">{product.name}</h3>
        <div className="flex items-center justify-between mt-2">
          <span className="text-lg font-bold text-ink">${product.price.toFixed(2)}</span>
          {product.countInStock === 0 ? (
            <span className="text-xs text-red-500 font-medium">Out of stock</span>
          ) : (
            <span className="text-xs text-gray-500">{product.countInStock} in stock</span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
