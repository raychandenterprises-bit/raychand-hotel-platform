
"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, MapPin, Hotel, RefreshCw } from "lucide-react";
import api from "@/lib/api";
import AppShell from "@/components/AppShell";
import HotelCard from "@/components/HotelCard";

function HotelDirectory() {
  const searchParams = useSearchParams();
  const [hotels, setHotels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState(searchParams.get("query") || "");
  const [sortBy, setSortBy] = useState("rating");

  const fetchHotels = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        limit: "50",
        page: "1",
        sortBy,
      });

      if (query.trim()) params.set("query", query.trim());

      const response = await api.get(`/hotels?${params.toString()}`);
      const result = response.data?.data;
      setHotels(Array.isArray(result) ? result : []);
    } catch (err) {
      console.error("Hotel directory error:", err);
      setError("होटल की जानकारी लोड नहीं हो पाई। कृपया दोबारा कोशिश करें।");
      setHotels([]);
    } finally {
      setLoading(false);
    }
  }, [query, sortBy]);

  useEffect(() => {
    fetchHotels();
  }, [fetchHotels]);

  return (
    <AppShell>
      <div className="hotel-directory">
        <section className="directory-hero">
          <div className="hero-content">
            <span className="hero-tag">
              <Hotel size={15} /> RAYCHAND HOTELS
            </span>
            <h1>Find Your Perfect Stay</h1>
            <p>
              अपने सफर के लिए सही होटल चुनें। होटल देखें, जानकारी जानें
              और अपनी पसंद का कमरा चुनें।
            </p>

            <form
              className="hotel-search"
              onSubmit={(e) => {
                e.preventDefault();
                fetchHotels();
              }}
            >
              <Search size={21} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="होटल का नाम या शहर खोजें..."
              />
              <button type="submit">Search Hotels</button>
            </form>
          </div>
        </section>

        <section className="directory-content">
          <div className="directory-heading">
            <div>
              <span className="section-eyebrow">EXPLORE OUR COLLECTION</span>
              <h2>Available Hotels</h2>
              <p>
                {loading
                  ? "होटल खोजे जा रहे हैं..."
                  : `${hotels.length} होटल मिले`}
              </p>
            </div>

            <div className="sort-control">
              <SlidersHorizontal size={17} />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="rating">Top Rated</option>
                <option value="newest">Recently Added</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="hotel-grid">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div className="hotel-skeleton" key={item}>
                  <div className="skeleton-image" />
                  <div className="skeleton-line" />
                  <div className="skeleton-line short" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="directory-empty">
              <p>{error}</p>
              <button onClick={fetchHotels}>फिर से कोशिश करें</button>
            </div>
          ) : hotels.length === 0 ? (
            <div className="directory-empty">
              <Hotel size={42} />
              <h3>अभी कोई होटल नहीं मिला</h3>
              <p>दूसरा नाम या शहर डालकर खोजें।</p>
              <button
                onClick={() => {
                  setQuery("");
                  setSortBy("rating");
                }}
              >
                सभी होटल देखें
              </button>
            </div>
          ) : (
            <div className="hotel-grid">
              {hotels.map((hotel) => (
                <HotelCard key={hotel.id} hotel={hotel} />
              ))}
            </div>
          )}

          <div className="directory-footer">
            <MapPin size={17} />
            <span>आपकी अगली यात्रा की शुरुआत यहीं से होती है।</span>
            <button onClick={fetchHotels} title="Refresh">
              <RefreshCw size={16} /> Refresh
            </button>
          </div>
        </section>
      </div>

      <style jsx>{`
        .hotel-directory { width: 100%; }
        .directory-hero {
          min-height: 310px;
          padding: 48px 34px;
          border-radius: 22px;
          color: white;
          display: flex;
          align-items: center;
          background:
            linear-gradient(90deg, rgba(10,24,43,.92), rgba(10,24,43,.48)),
            url("https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1600") center/cover;
          overflow: hidden;
        }
        .hero-content { max-width: 720px; width: 100%; }
        .hero-tag {
          display: inline-flex; align-items: center; gap: 8px;
          font-size: 12px; letter-spacing: 2px; font-weight: 800;
          color: #f4c76b; margin-bottom: 18px;
        }
        .hero-content h1 {
          font-size: clamp(32px, 5vw,  fifty);
          font-size: clamp(32px, 5vw, 52px);
          line-height: 1.08; margin: 0 0 14px; font-weight: 850;
        }
        .hero-content p { color: #e3e8ef; font-size: 15px; line-height: 1.7; }
        .hotel-search {
          margin-top: 25px; display: flex; align-items: center; gap: 12px;
          background: white; color: #26364a; padding: 8px 9px 8px 17px;
          border-radius: 13px; max-width: 650px;
          box-shadow: 0 12px 35px rgba(0,0,0,.2);
        }
        .hotel-search input {
          flex: 1; min-width: 0; border: 0; outline: 0;
          padding: 12px 2px; font-size: 14px; color: #26364a;
        }
        .hotel-search button, .directory-empty button {
          border: 0; border-radius: 9px; padding: 13px 20px;
          background: #b78332; color: white; font-weight: 750; cursor: pointer;
        }
        .directory-content { padding: 34px 2px; }
        .directory-heading {
          display: flex; justify-content: space-between; align-items: center;
          gap: 18px; margin-bottom: 24px;
        }
        .section-eyebrow { color: #b78332; font-size: 10px; font-weight: 800; letter-spacing: 2px; }
        .directory-heading h2 { margin: 6px 0; font-size: 27px; color: var(--text); }
        .directory-heading p { margin: 0; color: var(--muted); font-size: 13px; }
        .sort-control {
          display: flex; align-items: center; gap: 8px; padding: 10px 13px;
          border: 1px solid var(--border); border-radius: 10px;
          background: var(--surface); color: var(--text);
        }
        .sort-control select { border: 0; outline: 0; background: transparent; color: inherit; }
        .hotel-grid {
          display: grid; grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 22px;
        }
        .hotel-skeleton {
          padding: 10px; border: 1px solid var(--border);
          border-radius: 15px; background: var(--surface);
        }
        .skeleton-image {
          height: 190px; border-radius: 10px;
          background: linear-gradient(90deg,#e8e8e8,#f5f5f5,#e8e8e8);
          background-size: 200% 100%; animation: shimmer 1.4s infinite;
        }
        .skeleton-line {
          height: 15px; margin: 16px 5px 8px; width: 75%;
          border-radius: 6px; background: #e8e8e8;
        }
        .skeleton-line.short { width: 45%; margin-top: 10px; }
        .directory-empty {
          min-height: 230px; display: flex; flex-direction: column;
          align-items: center; justify-content: center; gap: 12px;
          color: var(--muted); border: 1px dashed var(--border);
          border-radius: 16px; text-align: center; padding: 25px;
        }
        .directory-empty h3 { color: var(--text); margin: 0; }
        .directory-empty p { margin: 0; }
        .directory-footer {
          display: flex; align-items: center; gap: 9px; margin-top: 28px;
          color: var(--muted); font-size: 13px;
        }
        .directory-footer button {
          margin-left: auto; display: flex; gap: 7px; align-items: center;
          padding: 9px 12px; border: 1px solid var(--border);
          border-radius: 9px; background: var(--surface);
          color: var(--text); cursor: pointer;
        }
        @keyframes shimmer { to { background-position: -200% 0; } }
        @media(max-width: 1000px) { .hotel-grid { grid-template-columns: repeat(2,minmax(0,1fr)); } }
        @media(max-width: 650px) {
          .directory-hero { padding: 30px 19px; min-height: 330px; }
          .hotel-search { flex-wrap: wrap; }
          .hotel-search input { flex: 1; }
          .hotel-search button { width: 100%; }
          .directory-heading { align-items: flex-start; flex-direction: column; }
          .hotel-grid { grid-template-columns: 1fr; }
          .directory-content { padding-top: 26px; }
        }
      `}</style>
    </AppShell>
  );
}

export default function HotelsPage() {
  return (
    <Suspense
      fallback={
        <AppShell>
          <div style={{ padding: 60, textAlign: "center" }}>Loading hotels...</div>
        </AppShell>
      }
    >
      <HotelDirectory />
    </Suspense>
  );
}
