import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

const Navbar = () => {
  const { userInfo, logout, isAdmin } = useAuth();
  const { itemsCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-20 bg-ink text-white">
      <nav className="max-w-6xl mx-auto flex items-center justify-between px-5 py-4">
        <Link to="/" className="font-display text-xl font-bold tracking-tight">
          Market<span className="text-brand-500">place</span>
        </Link>

        <div className="flex items-center gap-6 text-sm font-medium">
          <Link to="/" className="hover:text-brand-500 transition-colors">Shop</Link>

          {userInfo && (
            <Link to="/orders" className="hover:text-brand-500 transition-colors">My Orders</Link>
          )}

          {isAdmin && (
            <Link to="/admin" className="hover:text-brand-500 transition-colors">Admin</Link>
          )}

          <Link to="/cart" className="relative hover:text-brand-500 transition-colors">
            Cart
            {itemsCount > 0 && (
              <span className="absolute -top-2 -right-3 bg-brand-500 text-ink text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {itemsCount}
              </span>
            )}
          </Link>

          {userInfo ? (
            <div className="flex items-center gap-3">
              <span className="text-gray-300 hidden sm:inline">Hi, {userInfo.name.split(" ")[0]}</span>
              <button
                onClick={handleLogout}
                className="bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-md transition-colors"
              >
                Log out
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="bg-brand-500 hover:bg-brand-600 text-ink px-3 py-1.5 rounded-md font-semibold transition-colors"
            >
              Log in
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
