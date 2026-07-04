import React, { useState, useMemo } from "react";
import { ShoppingCart, Search, X, Plus, Minus, Trash2, Check, ChevronLeft, LayoutGrid, Package, LogOut } from "lucide-react";

const INITIAL_PRODUCTS = [
  { id: "p1", name: "Wireless Headphones", category: "Electronics", price: 89.99, stock: 25, img: "https://picsum.photos/seed/headphones/400/300", desc: "Over-ear wireless headphones with noise cancellation and 30-hour battery life." },
  { id: "p2", name: "Mechanical Keyboard", category: "Electronics", price: 119.5, stock: 15, img: "https://picsum.photos/seed/keyboard/400/300", desc: "Compact 75% mechanical keyboard with hot-swappable switches." },
  { id: "p3", name: "Ceramic Coffee Mug", category: "Home", price: 14.99, stock: 60, img: "https://picsum.photos/seed/mug/400/300", desc: "350ml handmade ceramic mug, dishwasher and microwave safe." },
  { id: "p4", name: "Running Shoes", category: "Apparel", price: 74.0, stock: 40, img: "https://picsum.photos/seed/shoes/400/300", desc: "Lightweight breathable running shoes with cushioned sole." },
  { id: "p5", name: "Yoga Mat", category: "Fitness", price: 24.99, stock: 35, img: "https://picsum.photos/seed/yogamat/400/300", desc: "Non-slip 6mm yoga mat with carrying strap." },
  { id: "p6", name: "Steel Water Bottle", category: "Fitness", price: 19.99, stock: 50, img: "https://picsum.photos/seed/bottle/400/300", desc: "Insulated 750ml bottle, keeps drinks cold for 24 hours." },
];

const CATEGORIES = ["Electronics", "Home", "Apparel", "Fitness"];
const STATUS_STEPS = ["pending", "processing", "shipped", "delivered"];
const STATUS_COLOR = {
  pending: "bg-yellow-100 text-yellow-800",
  processing: "bg-blue-100 text-blue-800",
  shipped: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

const emptyProductForm = { name: "", category: CATEGORIES[0], price: "", stock: "", desc: "", img: "" };
const emptyAddress = { fullName: "", address: "", city: "", postalCode: "", country: "" };

export default function StorePreview() {
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [role, setRole] = useState("guest"); // guest | user | admin
  const [page, setPage] = useState("home"); // home, product, cart, checkout, confirmation, orders, orderDetail, adminProducts, adminOrders, productForm
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [cart, setCart] = useState([]); // {productId, qty}
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("");
  const [orders, setOrders] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [address, setAddress] = useState(emptyAddress);
  const [payment, setPayment] = useState("Cash on Delivery");
  const [editingProductId, setEditingProductId] = useState(null);
  const [productForm, setProductForm] = useState(emptyProductForm);
  const [toast, setToast] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 1500);
  };

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesKeyword = keyword.trim() === "" || p.name.toLowerCase().includes(keyword.toLowerCase());
      const matchesCategory = category === "" || p.category === category;
      return matchesKeyword && matchesCategory;
    });
  }, [products, keyword, category]);

  const cartDetailed = cart.map((c) => ({ ...c, product: products.find((p) => p.id === c.productId) })).filter((c) => c.product);
  const itemsPrice = cartDetailed.reduce((sum, c) => sum + c.product.price * c.qty, 0);
  const shippingPrice = itemsPrice > 100 || itemsPrice === 0 ? 0 : 10;
  const totalPrice = itemsPrice + shippingPrice;
  const cartCount = cart.reduce((sum, c) => sum + c.qty, 0);

  const goHome = () => setPage("home");

  const openProduct = (id) => {
    setSelectedProductId(id);
    setPage("product");
  };

  const addToCart = (product, qty) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.productId === product.id);
      if (existing) {
        return prev.map((c) =>
          c.productId === product.id ? { ...c, qty: Math.min(c.qty + qty, product.stock) } : c
        );
      }
      return [...prev, { productId: product.id, qty }];
    });
    showToast(`Added ${product.name} to cart`);
  };

  const updateCartQty = (productId, qty) => {
    setCart((prev) => prev.map((c) => (c.productId === productId ? { ...c, qty } : c)));
  };

  const removeFromCart = (productId) => setCart((prev) => prev.filter((c) => c.productId !== productId));

  const handleLogin = (asRole) => {
    setRole(asRole);
    setPage("home");
    showToast(asRole === "admin" ? "Logged in as Admin" : "Logged in as Customer");
  };

  const handleLogout = () => {
    setRole("guest");
    setPage("home");
  };

  const goToCheckout = () => {
    if (role === "guest") {
      showToast("Please log in first");
      setPage("login");
      return;
    }
    setPage("checkout");
  };

  const placeOrder = () => {
    if (!address.fullName || !address.address || !address.city || !address.postalCode || !address.country) {
      showToast("Please fill in all shipping fields");
      return;
    }
    const order = {
      id: "ORD" + Math.random().toString(36).slice(2, 8).toUpperCase(),
      items: cartDetailed.map((c) => ({ name: c.product.name, price: c.product.price, qty: c.qty })),
      address: { ...address },
      payment,
      itemsPrice,
      shippingPrice,
      totalPrice,
      status: "pending",
      date: new Date().toLocaleDateString(),
    };
    setOrders((prev) => [order, ...prev]);
    // decrement stock
    setProducts((prev) =>
      prev.map((p) => {
        const item = cartDetailed.find((c) => c.product.id === p.id);
        return item ? { ...p, stock: Math.max(0, p.stock - item.qty) } : p;
      })
    );
    setCart([]);
    setAddress(emptyAddress);
    setSelectedOrderId(order.id);
    setPage("confirmation");
  };

  const updateOrderStatus = (orderId, status) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
  };

  const openNewProductForm = () => {
    setEditingProductId(null);
    setProductForm(emptyProductForm);
    setPage("productForm");
  };

  const openEditProductForm = (product) => {
    setEditingProductId(product.id);
    setProductForm({ name: product.name, category: product.category, price: product.price, stock: product.stock, desc: product.desc, img: product.img });
    setPage("productForm");
  };

  const saveProduct = () => {
    if (!productForm.name || !productForm.price || !productForm.stock) {
      showToast("Please fill in name, price, and stock");
      return;
    }
    if (editingProductId) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === editingProductId
            ? { ...p, ...productForm, price: Number(productForm.price), stock: Number(productForm.stock) }
            : p
        )
      );
      showToast("Product updated");
    } else {
      const newProduct = {
        id: "p" + Math.random().toString(36).slice(2, 8),
        ...productForm,
        price: Number(productForm.price),
        stock: Number(productForm.stock),
        img: productForm.img || "https://picsum.photos/seed/" + Math.random().toString(36).slice(2, 6) + "/400/300",
      };
      setProducts((prev) => [newProduct, ...prev]);
      showToast("Product created");
    }
    setPage("adminProducts");
  };

  const deleteProduct = (id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    showToast("Product deleted");
  };

  const selectedProduct = products.find((p) => p.id === selectedProductId);
  const selectedOrder = orders.find((o) => o.id === selectedOrderId);

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }} className="min-h-screen bg-gray-50 text-gray-900 flex flex-col">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-gray-900 text-white text-sm px-4 py-2 rounded-lg shadow-lg flex items-center gap-2">
          <Check size={14} className="text-emerald-400" /> {toast}
        </div>
      )}

      {/* Navbar */}
      <header className="sticky top-0 z-20 bg-gray-900 text-white">
        <nav className="max-w-5xl mx-auto flex items-center justify-between px-5 py-4">
          <button onClick={goHome} className="font-bold text-lg tracking-tight">
            Market<span className="text-emerald-400">place</span>
          </button>
          <div className="flex items-center gap-5 text-sm font-medium">
            <button onClick={goHome} className="hover:text-emerald-400 transition-colors">Shop</button>
            {role !== "guest" && (
              <button onClick={() => setPage("orders")} className="hover:text-emerald-400 transition-colors">My Orders</button>
            )}
            {role === "admin" && (
              <button onClick={() => setPage("adminProducts")} className="hover:text-emerald-400 transition-colors flex items-center gap-1">
                <LayoutGrid size={14} /> Admin
              </button>
            )}
            <button onClick={() => setPage("cart")} className="relative hover:text-emerald-400 transition-colors">
              <ShoppingCart size={18} />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-emerald-400 text-gray-900 text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
            {role === "guest" ? (
              <button onClick={() => setPage("login")} className="bg-emerald-400 text-gray-900 px-3 py-1.5 rounded-md font-semibold hover:bg-emerald-300 transition-colors">
                Log in
              </button>
            ) : (
              <button onClick={handleLogout} className="bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-md flex items-center gap-1 transition-colors">
                <LogOut size={13} /> Log out
              </button>
            )}
          </div>
        </nav>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full px-5 py-8">
        {/* HOME */}
        {page === "home" && (
          <div>
            <h1 className="text-2xl font-bold mb-1">Browse the catalog</h1>
            <p className="text-gray-500 mb-6 text-sm">Preview mode — data resets on refresh, nothing is saved.</p>

            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <div className="relative flex-1">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Search products..."
                  className="w-full border border-gray-300 rounded-lg pl-9 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400">
                <option value="">All categories</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            {filteredProducts.length === 0 ? (
              <p className="text-gray-500">No products match your search.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredProducts.map((p) => (
                  <button key={p.id} onClick={() => openProduct(p.id)} className="text-left bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all">
                    <div className="aspect-[4/3] bg-gray-100 overflow-hidden">
                      <img src={p.img} alt={p.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-4">
                      <p className="text-[11px] uppercase tracking-wide text-emerald-600 font-semibold">{p.category}</p>
                      <h3 className="font-bold mt-1 truncate">{p.name}</h3>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-lg font-bold">${p.price.toFixed(2)}</span>
                        <span className={`text-xs ${p.stock === 0 ? "text-red-500" : "text-gray-500"}`}>
                          {p.stock === 0 ? "Out of stock" : `${p.stock} in stock`}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PRODUCT DETAIL */}
        {page === "product" && selectedProduct && (
          <ProductDetailView product={selectedProduct} onBack={goHome} onAdd={addToCart} />
        )}

        {/* CART */}
        {page === "cart" && (
          <div className="max-w-2xl">
            <h1 className="text-2xl font-bold mb-6">Your cart</h1>
            {cartDetailed.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-gray-500 mb-4">Your cart is empty.</p>
                <button onClick={goHome} className="bg-gray-900 text-white px-5 py-2.5 rounded-lg font-semibold">Browse products</button>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  {cartDetailed.map((c) => (
                    <div key={c.productId} className="flex items-center gap-4 bg-white border border-gray-200 rounded-xl p-4">
                      <img src={c.product.img} alt={c.product.name} className="w-16 h-16 object-cover rounded-lg" />
                      <div className="flex-1">
                        <p className="font-semibold">{c.product.name}</p>
                        <p className="text-gray-500 text-sm">${c.product.price.toFixed(2)} each</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => updateCartQty(c.productId, Math.max(1, c.qty - 1))} className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200">
                          <Minus size={12} />
                        </button>
                        <span className="w-6 text-center text-sm">{c.qty}</span>
                        <button onClick={() => updateCartQty(c.productId, Math.min(c.product.stock, c.qty + 1))} className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200">
                          <Plus size={12} />
                        </button>
                      </div>
                      <p className="w-16 text-right font-semibold text-sm">${(c.product.price * c.qty).toFixed(2)}</p>
                      <button onClick={() => removeFromCart(c.productId)} className="text-red-500 hover:text-red-700">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="mt-6 bg-white border border-gray-200 rounded-xl p-5 flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-xs">Subtotal</p>
                    <p className="text-xl font-bold">${itemsPrice.toFixed(2)}</p>
                  </div>
                  <button onClick={goToCheckout} className="bg-emerald-400 hover:bg-emerald-300 text-gray-900 font-semibold px-5 py-2.5 rounded-lg transition-colors">
                    Proceed to checkout
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* CHECKOUT */}
        {page === "checkout" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div>
              <h1 className="text-2xl font-bold mb-6">Shipping details</h1>
              <div className="space-y-3">
                <input placeholder="Full name" value={address.fullName} onChange={(e) => setAddress({ ...address, fullName: e.target.value })} className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400" />
                <input placeholder="Street address" value={address.address} onChange={(e) => setAddress({ ...address, address: e.target.value })} className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400" />
                <div className="grid grid-cols-2 gap-3">
                  <input placeholder="City" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400" />
                  <input placeholder="Postal code" value={address.postalCode} onChange={(e) => setAddress({ ...address, postalCode: e.target.value })} className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400" />
                </div>
                <input placeholder="Country" value={address.country} onChange={(e) => setAddress({ ...address, country: e.target.value })} className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400" />
                <select value={payment} onChange={(e) => setPayment(e.target.value)} className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400">
                  <option>Cash on Delivery</option>
                  <option>Card on Delivery</option>
                  <option>Bank Transfer</option>
                </select>
                <button onClick={placeOrder} className="w-full bg-emerald-400 hover:bg-emerald-300 text-gray-900 font-semibold py-2.5 rounded-lg transition-colors">
                  Place order
                </button>
              </div>
            </div>
            <div>
              <h2 className="text-lg font-bold mb-4">Order summary</h2>
              <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-2 text-sm">
                {cartDetailed.map((c) => (
                  <div key={c.productId} className="flex justify-between">
                    <span>{c.product.name} × {c.qty}</span>
                    <span>${(c.product.price * c.qty).toFixed(2)}</span>
                  </div>
                ))}
                <hr />
                <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>${itemsPrice.toFixed(2)}</span></div>
                <div className="flex justify-between text-gray-600"><span>Shipping</span><span>{shippingPrice === 0 ? "Free" : `$${shippingPrice.toFixed(2)}`}</span></div>
                <hr />
                <div className="flex justify-between font-bold text-base"><span>Total</span><span>${totalPrice.toFixed(2)}</span></div>
              </div>
            </div>
          </div>
        )}

        {/* CONFIRMATION */}
        {page === "confirmation" && selectedOrder && (
          <div className="max-w-md mx-auto text-center py-12">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check size={28} />
            </div>
            <h1 className="text-2xl font-bold mb-2">Order placed!</h1>
            <p className="text-gray-500 mb-6">Order #{selectedOrder.id} — ${selectedOrder.totalPrice.toFixed(2)}</p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => setPage("orderDetail")} className="bg-gray-900 text-white px-5 py-2.5 rounded-lg font-semibold">View order</button>
              <button onClick={goHome} className="bg-gray-100 text-gray-700 px-5 py-2.5 rounded-lg font-semibold">Continue shopping</button>
            </div>
          </div>
        )}

        {/* MY ORDERS */}
        {page === "orders" && (
          <div className="max-w-2xl">
            <h1 className="text-2xl font-bold mb-6">My orders</h1>
            {orders.length === 0 ? (
              <p className="text-gray-500">No orders yet — place one from the cart.</p>
            ) : (
              <div className="space-y-3">
                {orders.map((o) => (
                  <button key={o.id} onClick={() => { setSelectedOrderId(o.id); setPage("orderDetail"); }} className="w-full flex items-center justify-between bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow text-left">
                    <div>
                      <p className="font-semibold">Order #{o.id}</p>
                      <p className="text-sm text-gray-500">{o.date}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-semibold">${o.totalPrice.toFixed(2)}</span>
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${STATUS_COLOR[o.status]}`}>{o.status}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ORDER DETAIL */}
        {page === "orderDetail" && selectedOrder && (
          <div className="max-w-2xl">
            <button onClick={() => setPage("orders")} className="text-sm text-gray-500 hover:text-gray-900 mb-4 flex items-center gap-1">
              <ChevronLeft size={14} /> Back to orders
            </button>
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-bold">Order #{selectedOrder.id}</h1>
              <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${STATUS_COLOR[selectedOrder.status]}`}>{selectedOrder.status}</span>
            </div>
            {selectedOrder.status !== "cancelled" && (
              <div className="flex items-center mb-10">
                {STATUS_STEPS.map((step, idx) => {
                  const currentIdx = STATUS_STEPS.indexOf(selectedOrder.status);
                  return (
                    <React.Fragment key={step}>
                      <div className="flex flex-col items-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${idx <= currentIdx ? "bg-emerald-400 text-gray-900" : "bg-gray-200 text-gray-400"}`}>{idx + 1}</div>
                        <span className="text-xs mt-1 capitalize text-gray-500">{step}</span>
                      </div>
                      {idx < STATUS_STEPS.length - 1 && <div className={`flex-1 h-0.5 ${idx < currentIdx ? "bg-emerald-400" : "bg-gray-200"}`} />}
                    </React.Fragment>
                  );
                })}
              </div>
            )}
            <div className="grid grid-cols-2 gap-8 text-sm">
              <div>
                <h2 className="font-semibold mb-2">Shipping address</h2>
                <p className="text-gray-600 leading-relaxed">
                  {selectedOrder.address.fullName}<br />{selectedOrder.address.address}<br />
                  {selectedOrder.address.city}, {selectedOrder.address.postalCode}<br />{selectedOrder.address.country}
                </p>
              </div>
              <div>
                <h2 className="font-semibold mb-2">Items</h2>
                <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-2">
                  {selectedOrder.items.map((it, i) => (
                    <div key={i} className="flex justify-between"><span>{it.name} × {it.qty}</span><span>${(it.price * it.qty).toFixed(2)}</span></div>
                  ))}
                  <hr /><div className="flex justify-between font-bold"><span>Total</span><span>${selectedOrder.totalPrice.toFixed(2)}</span></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* LOGIN */}
        {page === "login" && (
          <div className="max-w-sm mx-auto py-12 text-center">
            <h1 className="text-2xl font-bold mb-2">Log in (preview)</h1>
            <p className="text-gray-500 mb-8 text-sm">No password needed here — just pick a role to try the experience.</p>
            <div className="space-y-3">
              <button onClick={() => handleLogin("user")} className="w-full bg-gray-900 text-white font-semibold py-3 rounded-lg">Continue as Customer</button>
              <button onClick={() => handleLogin("admin")} className="w-full bg-emerald-400 text-gray-900 font-semibold py-3 rounded-lg">Continue as Admin</button>
            </div>
          </div>
        )}

        {/* ADMIN PRODUCTS */}
        {page === "adminProducts" && role === "admin" && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-bold">Admin — Products</h1>
              <div className="flex gap-2">
                <button onClick={() => setPage("adminOrders")} className="text-sm font-medium text-gray-500 hover:text-gray-900 flex items-center gap-1 px-3 py-2">
                  <Package size={14} /> View orders
                </button>
                <button onClick={openNewProductForm} className="bg-emerald-400 hover:bg-emerald-300 text-gray-900 font-semibold px-4 py-2 rounded-lg text-sm">+ Add product</button>
              </div>
            </div>
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-500 text-left">
                  <tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Price</th><th className="px-4 py-3">Stock</th><th className="px-4 py-3 text-right">Actions</th></tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id} className="border-t border-gray-100">
                      <td className="px-4 py-3 font-medium">{p.name}</td>
                      <td className="px-4 py-3 text-gray-500">{p.category}</td>
                      <td className="px-4 py-3">${p.price.toFixed(2)}</td>
                      <td className="px-4 py-3">{p.stock}</td>
                      <td className="px-4 py-3 text-right space-x-3">
                        <button onClick={() => openEditProductForm(p)} className="text-emerald-600 hover:underline">Edit</button>
                        <button onClick={() => deleteProduct(p.id)} className="text-red-500 hover:underline">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* PRODUCT FORM (admin add/edit) */}
        {page === "productForm" && role === "admin" && (
          <div className="max-w-lg">
            <h1 className="text-xl font-bold mb-6">{editingProductId ? "Edit product" : "Add new product"}</h1>
            <div className="space-y-3">
              <input placeholder="Product name" value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400" />
              <textarea placeholder="Description" rows={3} value={productForm.desc} onChange={(e) => setProductForm({ ...productForm, desc: e.target.value })} className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400" />
              <div className="grid grid-cols-2 gap-3">
                <input type="number" placeholder="Price" value={productForm.price} onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400" />
                <input type="number" placeholder="Stock" value={productForm.stock} onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })} className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400" />
              </div>
              <select value={productForm.category} onChange={(e) => setProductForm({ ...productForm, category: e.target.value })} className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <input placeholder="Image URL (optional)" value={productForm.img} onChange={(e) => setProductForm({ ...productForm, img: e.target.value })} className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400" />
              <div className="flex gap-3 pt-2">
                <button onClick={saveProduct} className="bg-emerald-400 hover:bg-emerald-300 text-gray-900 font-semibold px-5 py-2.5 rounded-lg">{editingProductId ? "Save changes" : "Create product"}</button>
                <button onClick={() => setPage("adminProducts")} className="bg-gray-100 text-gray-600 font-semibold px-5 py-2.5 rounded-lg hover:bg-gray-200">Cancel</button>
              </div>
            </div>
          </div>
        )}

        {/* ADMIN ORDERS */}
        {page === "adminOrders" && role === "admin" && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-bold">Admin — Orders</h1>
              <button onClick={() => setPage("adminProducts")} className="text-sm font-medium text-gray-500 hover:text-gray-900 flex items-center gap-1 px-3 py-2">
                <LayoutGrid size={14} /> View products
              </button>
            </div>
            {orders.length === 0 ? (
              <p className="text-gray-500">No orders placed yet in this preview session.</p>
            ) : (
              <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-gray-500 text-left">
                    <tr><th className="px-4 py-3">Order</th><th className="px-4 py-3">Total</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Status</th></tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.id} className="border-t border-gray-100">
                        <td className="px-4 py-3 font-medium">#{o.id}</td>
                        <td className="px-4 py-3">${o.totalPrice.toFixed(2)}</td>
                        <td className="px-4 py-3 text-gray-500">{o.date}</td>
                        <td className="px-4 py-3">
                          <select value={o.status} onChange={(e) => updateOrderStatus(o.id, e.target.value)} className={`text-xs font-medium px-2 py-1 rounded-full capitalize border-0 ${STATUS_COLOR[o.status]}`}>
                            {[...STATUS_STEPS, "cancelled"].map((s) => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="text-center text-xs text-gray-400 py-6">
        Interactive preview — connect the real backend to persist products, orders, and accounts.
      </footer>
    </div>
  );
}

function ProductDetailView({ product, onBack, onAdd }) {
  const [qty, setQty] = useState(1);
  return (
    <div>
      <button onClick={onBack} className="text-sm text-gray-500 hover:text-gray-900 mb-6 flex items-center gap-1">
        <ChevronLeft size={14} /> Back
      </button>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="rounded-xl overflow-hidden bg-gray-100 aspect-[4/3]">
          <img src={product.img} alt={product.name} className="w-full h-full object-cover" />
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-emerald-600 font-semibold">{product.category}</p>
          <h1 className="text-2xl font-bold mt-1">{product.name}</h1>
          <p className="text-xl font-bold mt-3">${product.price.toFixed(2)}</p>
          <p className="text-gray-600 mt-4 leading-relaxed text-sm">{product.desc}</p>
          <p className="text-sm mt-4 text-gray-500">{product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}</p>
          {product.stock > 0 && (
            <div className="flex items-center gap-3 mt-6">
              <div className="flex items-center border border-gray-300 rounded-lg">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-3 py-2"><Minus size={14} /></button>
                <span className="px-3">{qty}</span>
                <button onClick={() => setQty(Math.min(product.stock, qty + 1))} className="px-3 py-2"><Plus size={14} /></button>
              </div>
              <button onClick={() => onAdd(product, qty)} className="bg-emerald-400 hover:bg-emerald-300 text-gray-900 font-semibold px-6 py-2.5 rounded-lg transition-colors">
                Add to cart
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
