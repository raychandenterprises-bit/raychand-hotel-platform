
"use client";

import { useState, useEffect } from "react";
import api from "@/lib/api";
import AppShell from "@/components/AppShell";
import Pagination from "@/components/Pagination";
import toast from "react-hot-toast";
import { Trash2, Star, Plus, X, UploadCloud, Hotel } from "lucide-react";

export default function AdminHotelsPage() {
  const [hotels, setHotels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [countries, setCountries] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [photos, setPhotos] = useState<File[]>([]);

  const [form, setForm] = useState({
    name: "",
    description: "",
    address: "",
    countryId: "",
    cityId: "",
    starRating: "3",
    phoneNumber: "",
    email: "",
    website: "",
  });

  const fetchHotels = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/hotels?page=${page}&limit=10`);
      setHotels(data.data || []);
      setTotalPages(data.pagination?.totalPages || 1);
    } catch (error) {
      toast.error("Hotels could not be loaded");
    } finally {
      setLoading(false);
    }
  };

  const fetchCountries = async () => {
    try {
      const { data } = await api.get("/locations/countries");
      setCountries(data.data || []);
    } catch {
      toast.error("Countries could not be loaded");
    }
  };

  const fetchCities = async (countryId: string) => {
    if (!countryId) {
      setCities([]);
      return;
    }
    try {
      const { data } = await api.get(
        `/locations/cities?countryId=${countryId}`
      );
      setCities(data.data || []);
    } catch {
      toast.error("Cities could not be loaded");
    }
  };

  useEffect(() => {
    fetchHotels();
  }, [page]);

  useEffect(() => {
    if (showForm) fetchCountries();
  }, [showForm]);

  const updateForm = (key: string, value: string) => {
    setForm((old) => ({ ...old, [key]: value }));
  };

  const handleCountryChange = (countryId: string) => {
    setForm((old) => ({ ...old, countryId, cityId: "" }));
    fetchCities(countryId);
  };

  const handlePhotoChange = (files: FileList | null) => {
    if (!files) return;
    const selected = Array.from(files);
    if (selected.length > 10) {
      toast.error("Maximum 10 photos allowed");
      return;
    }
    if (selected.some((file) => !file.type.startsWith("image/"))) {
      toast.error("Only image files are allowed");
      return;
    }
    if (selected.some((file) => file.size > 5 * 1024 * 1024)) {
      toast.error("Each image must be under 5 MB");
      return;
    }
    setPhotos(selected);
  };

  const resetForm = () => {
    setForm({
      name: "",
      description: "",
      address: "",
      countryId: "",
      cityId: "",
      starRating: "3",
      phoneNumber: "",
      email: "",
      website: "",
    });
    setPhotos([]);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.countryId || !form.cityId) {
      toast.error("Please select country and city");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        ...form,
        starRating: Number(form.starRating),
        website: form.website.trim() || undefined,
      };

      const response = await api.post("/hotels", payload);
      const newHotel = response.data?.data;

      if (photos.length > 0 && newHotel?.id) {
        const imageData = new FormData();
        photos.forEach((photo) => imageData.append("images", photo));

        await api.post(
          `/hotels/${newHotel.id}/images`,
          imageData
        );
      }

      toast.success(
        photos.length > 0
          ? "Hotel and photos added successfully"
          : "Hotel added successfully"
      );

      resetForm();
      setShowForm(false);
      setPage(1);
      await fetchHotels();
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
        "Hotel could not be added. Please check your details."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this hotel?")) return;
    try {
      await api.delete(`/hotels/${id}`);
      toast.success("Hotel deleted");
      fetchHotels();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to delete hotel");
    }
  };

  const fieldStyle: React.CSSProperties = {
    width: "100%",
    padding: "12px 13px",
    border: "1px solid var(--border)",
    borderRadius: "9px",
    background: "var(--surface)",
    color: "var(--text)",
    outline: "none",
    fontSize: "14px",
  };

  const labelStyle: React.CSSProperties = {
    display: "block",
    marginBottom: "7px",
    fontSize: "13px",
    fontWeight: 650,
    color: "var(--text)",
  };

  return (
    <AppShell>
      <div className="topbar">
        <div className="topbar-left">
          <h1 className="topbar-title">Manage Hotels</h1>
          <p className="topbar-subtitle">
            Add and manage your hotel properties
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => setShowForm(true)}
        >
          <Plus size={17} /> Add New Hotel
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 25, padding: 22 }}>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Hotel size={22} />
              <h2 className="card-title">Add New Hotel</h2>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-icon"
              onClick={() => {
                setShowForm(false);
                resetForm();
              }}
            >
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleCreate}>
            <div className="hotel-form-grid">
              <div>
                <label style={labelStyle}>Hotel Name *</label>
                <input
                  required
                  minLength={2}
                  maxLength={200}
                  style={fieldStyle}
                  placeholder="Enter hotel name"
                  value={form.name}
                  onChange={(e) => updateForm("name", e.target.value)}
                />
              </div>

              <div>
                <label style={labelStyle}>Star Rating *</label>
                <select
                  required
                  style={fieldStyle}
                  value={form.starRating}
                  onChange={(e) => updateForm("starRating", e.target.value)}
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>{n} Star</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={labelStyle}>Country *</label>
                <select
                  required
                  style={fieldStyle}
                  value={form.countryId}
                  onChange={(e) => handleCountryChange(e.target.value)}
                >
                  <option value="">Select Country</option>
                  {countries.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={labelStyle}>City *</label>
                <select
                  required
                  style={fieldStyle}
                  value={form.cityId}
                  onChange={(e) => updateForm("cityId", e.target.value)}
                  disabled={!form.countryId}
                >
                  <option value="">Select City</option>
                  {cities.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="full-width">
                <label style={labelStyle}>Full Address *</label>
                <input
                  required
                  minLength={5}
                  style={fieldStyle}
                  placeholder="Street, area, landmark and postal code"
                  value={form.address}
                  onChange={(e) => updateForm("address", e.target.value)}
                />
              </div>

              <div className="full-width">
                <label style={labelStyle}>Hotel Description *</label>
                <textarea
                  required
                  minLength={10}
                  rows={4}
                  style={{ ...fieldStyle, resize: "vertical" }}
                  placeholder="Describe hotel facilities, rooms and services..."
                  value={form.description}
                  onChange={(e) => updateForm("description", e.target.value)}
                />
              </div>

              <div>
                <label style={labelStyle}>Contact Number *</label>
                <input
                  required
                  minLength={5}
                  style={fieldStyle}
                  placeholder="Hotel contact number"
                  value={form.phoneNumber}
                  onChange={(e) => updateForm("phoneNumber", e.target.value)}
                />
              </div>

              <div>
                <label style={labelStyle}>Email Address *</label>
                <input
                  required
                  type="email"
                  style={fieldStyle}
                  placeholder="hotel@example.com"
                  value={form.email}
                  onChange={(e) => updateForm("email", e.target.value)}
                />
              </div>

              <div className="full-width">
                <label style={labelStyle}>Website (Optional)</label>
                <input
                  type="url"
                  style={fieldStyle}
                  placeholder="https://example.com"
                  value={form.website}
                  onChange={(e) => updateForm("website", e.target.value)}
                />
              </div>

              <div className="full-width">
                <label style={labelStyle}>Hotel Photos (Maximum 10)</label>
                <label className="hotel-upload">
                  <UploadCloud size={27} />
                  <strong>Choose hotel photos</strong>
                  <span>Image files only, maximum 5 MB each</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    hidden
                    onChange={(e) => handlePhotoChange(e.target.files)}
                  />
                </label>
                {photos.length > 0 && (
                  <p className="color-muted" style={{ fontSize: 13, marginTop: 10 }}>
                    {photos.length} photo(s) selected: {photos.map((p) => p.name).join(", ")}
                  </p>
                )}
              </div>
            </div>

            <div className="flex gap-3 mt-6" style={{ flexWrap: "wrap" }}>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
              >
                {saving ? "Saving Hotel..." : "Save Hotel"}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={saving}
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Hotel</th>
              <th>Location</th>
              <th>Rating</th>
              <th>Rooms</th>
              <th>Bookings</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {hotels.map((h: any) => (
              <tr key={h.id}>
                <td style={{ fontWeight: 600 }}>{h.name}</td>
                <td className="color-muted">{h.city?.name}</td>
                <td>
                  <div className="flex items-center gap-1">
                    <Star size={12} style={{ fill: "#fbbf24", color: "#fbbf24" }} />
                    <span>{h.starRating}</span>
                  </div>
                </td>
                <td>{h._count?.rooms ?? 0}</td>
                <td>{h._count?.bookings ?? 0}</td>
                <td>
                  <span className={`badge ${h.isActive ? "badge-green" : "badge-red"}`}>
                    {h.isActive ? "Active" : "Inactive"}
                  </span>
                </td>
                <td>
                  <button
                    onClick={() => handleDelete(h.id)}
                    className="btn btn-danger btn-icon btn-sm"
                    title="Delete hotel"
                  >
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && hotels.length === 0 && (
          <div className="empty-state">No hotels added yet.</div>
        )}
        {loading && <div className="empty-state">Loading hotels...</div>}
      </div>

      <Pagination
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
      />

      <style jsx>{`
        .hotel-form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 18px;
        }
        .full-width { grid-column: 1 / -1; }
        .hotel-upload {
          min-height: 125px;
          border: 2px dashed var(--border);
          border-radius: 12px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 7px;
          cursor: pointer;
          color: var(--muted);
          text-align: center;
          padding: 18px;
        }
        .hotel-upload strong { color: var(--text); }
        .hotel-upload span { font-size: 12px; }
        @media(max-width: 650px) {
          .hotel-form-grid { grid-template-columns: 1fr; }
          .full-width { grid-column: auto; }
        }
      `}</style>
    </AppShell>
  );
}
