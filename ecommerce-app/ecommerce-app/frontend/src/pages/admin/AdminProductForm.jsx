import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../api/axios.js";

const emptyForm = { name: "", description: "", price: "", category: "", imageUrl: "", countInStock: "" };

const AdminProductForm = () => {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEditMode) {
      api.get(`/products/${id}`).then(({ data }) => {
        setForm({
          name: data.name,
          description: data.description,
          price: data.price,
          category: data.category,
          imageUrl: data.imageUrl,
          countInStock: data.countInStock,
        });
      });
    }
  }, [id, isEditMode]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const payload = { ...form, price: Number(form.price), countInStock: Number(form.countInStock) };
      if (isEditMode) {
        await api.put(`/products/${id}`, payload);
      } else {
        await api.post("/products", payload);
      }
      navigate("/admin");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl">
      <h2 className="text-xl font-bold text-ink mb-4">{isEditMode ? "Edit product" : "Add new product"}</h2>
      {error && <p className="text-red-500 mb-4 text-sm">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <input name="name" placeholder="Product name" required value={form.name} onChange={handleChange}
          className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500" />
        <textarea name="description" placeholder="Description" required rows={4} value={form.description} onChange={handleChange}
          className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500" />
        <div className="grid grid-cols-2 gap-3">
          <input name="price" type="number" step="0.01" min="0" placeholder="Price" required value={form.price} onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500" />
          <input name="countInStock" type="number" min="0" placeholder="Stock quantity" required value={form.countInStock} onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500" />
        </div>
        <input name="category" placeholder="Category" required value={form.category} onChange={handleChange}
          className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500" />
        <input name="imageUrl" placeholder="Image URL (optional)" value={form.imageUrl} onChange={handleChange}
          className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500" />

        <div className="flex gap-3">
          <button type="submit" disabled={loading}
            className="bg-brand-500 hover:bg-brand-600 text-ink font-semibold px-5 py-2.5 rounded-lg transition-colors disabled:opacity-50">
            {loading ? "Saving..." : isEditMode ? "Save changes" : "Create product"}
          </button>
          <button type="button" onClick={() => navigate("/admin")}
            className="bg-gray-100 text-gray-600 font-semibold px-5 py-2.5 rounded-lg hover:bg-gray-200 transition-colors">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminProductForm;
