
"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import AppShell from "@/components/AppShell";
import toast from "react-hot-toast";
import { Globe, MapPin, RefreshCw } from "lucide-react";

export default function ManageLocationsPage() {
  const [countries, setCountries] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [countryName, setCountryName] = useState("");
  const [countryCode, setCountryCode] = useState("");
  const [cityName, setCityName] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("");
  const [saving, setSaving] = useState(false);

  const loadLocations = async () => {
    try {
      const [countryRes, cityRes] = await Promise.all([
        api.get("/locations/countries"),
        api.get("/locations/cities"),
      ]);
      setCountries(countryRes.data.data || []);
      setCities(cityRes.data.data || []);
    } catch (error: any) {
  console.error("ADD COUNTRY ERROR:", error);

  const message =
    error.response?.data?.message ||
    error.message ||
    "Unknown error";

  toast.error(
    `Country Error: ${message} (Status: ${error.response?.status || "No Response"})`,
    { duration: 10000 }
  );
}
  };

  useEffect(() => {
    loadLocations();
  }, []);

  const addCountry = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/locations/countries", {
        name: countryName.trim(),
        code: countryCode.trim().toUpperCase(),
      });
      toast.success("Country added successfully");
      setCountryName("");
      setCountryCode("");
      await loadLocations();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Could not add country");
    } finally {
      setSaving(false);
    }
  };

  const addCity = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/locations/cities", {
        name: cityName.trim(),
        countryId: selectedCountry,
      });
      toast.success("City added successfully");
      setCityName("");
      await loadLocations();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Could not add city");
    } finally {
      setSaving(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "12px",
    border: "1px solid var(--border)",
    borderRadius: 9,
    background: "var(--surface)",
    color: "var(--text)",
    marginTop: 7,
  };

  return (
    <AppShell>
      <div className="topbar">
        <div className="topbar-left">
          <h1 className="topbar-title">Manage Countries & Cities</h1>
          <p className="topbar-subtitle">Add locations for your hotels</p>
        </div>
        <button className="btn btn-secondary" onClick={loadLocations}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      <div className="location-grid">
        <section className="card location-card">
          <Globe size={25} />
          <h2>Add Country</h2>
          <form onSubmit={addCountry}>
            <label>Country Name</label>
            <input
              required
              style={inputStyle}
              placeholder="Example: India"
              value={countryName}
              onChange={(e) => setCountryName(e.target.value)}
            />

            <label>Country Code (ISO 2 letters)</label>
            <input
              required
              minLength={2}
              maxLength={2}
              style={inputStyle}
              placeholder="Example: IN"
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value.toUpperCase())}
            />

            <button className="btn btn-primary" disabled={saving} style={{ marginTop: 18 }}>
              Add Country
            </button>
          </form>

          <h3>Saved Countries ({countries.length})</h3>
          {countries.map((c) => (
            <div className="location-item" key={c.id}>
              {c.name} <span>{c.code}</span>
            </div>
          ))}
        </section>

        <section className="card location-card">
          <MapPin size={25} />
          <h2>Add City</h2>
          <form onSubmit={addCity}>
            <label>Select Country</label>
            <select
              required
              style={inputStyle}
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value)}
            >
              <option value="">Choose Country</option>
              {countries.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>

            <label>City Name</label>
            <input
              required
              style={inputStyle}
              placeholder="Example: Jaipur"
              value={cityName}
              onChange={(e) => setCityName(e.target.value)}
            />

            <button
              className="btn btn-primary"
              disabled={saving || !countries.length}
              style={{ marginTop: 18 }}
            >
              Add City
            </button>
          </form>

          <h3>Saved Cities ({cities.length})</h3>
          {cities.map((c) => (
            <div className="location-item" key={c.id}>
              {c.name}
              <span>{c.country?.name || ""}</span>
            </div>
          ))}
        </section>
      </div>

      <style jsx>{`
        .location-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
        }
        .location-card { padding: 22px; }
        .location-card h2 { margin: 12px 0 20px; font-size: 20px; }
        .location-card h3 { margin: 25px 0 12px; font-size: 15px; }
        .location-card label {
          display: block;
          margin-top: 15px;
          font-size: 13px;
          font-weight: 650;
        }
        .location-item {
          display: flex;
          justify-content: space-between;
          padding: 10px;
          border-bottom: 1px solid var(--border);
          font-size: 13px;
        }
        .location-item span { color: var(--muted); }
        @media(max-width: 700px) {
          .location-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </AppShell>
  );
}
