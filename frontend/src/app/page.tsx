
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import HotelCard from "@/components/HotelCard";
import AppShell from "@/components/AppShell";
import {
  Search, ShieldCheck, Headphones, BadgeCheck,
  MapPin, ArrowRight, Sparkles, Building2
} from "lucide-react";

export default function HomePage() {
  const [hotels, setHotels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    api.get("/hotels?limit=6&sortBy=rating")
      .then(({ data }) => setHotels(data.data || []))
      .catch((error) => console.error("Hotel loading error:", error))
      .finally(() => setLoading(false));
  }, []);

  const search = (event: React.FormEvent) => {
    event.preventDefault();
    window.location.href =
      `/hotels?query=${encodeURIComponent(query.trim())}`;
  };

  return (
    <AppShell>
      <main className="rh-home">
        <section className="rh-hero">
          <div className="rh-hero-glow" />

          <div className="rh-hero-copy">
            <span className="rh-eyebrow">
              <Sparkles size={14} /> STAYS THAT FEEL SPECIAL
            </span>

            <h1>
              Find your next<br />
              <em>great stay.</em>
            </h1>

            <p>
              Discover handpicked hotels, compare rooms and book
              your stay with confidence—all in one place.
            </p>

            <form className="rh-search" onSubmit={search}>
              <MapPin size={20} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Where do you want to go?"
                aria-label="Search destination or hotel"
              />
              <button type="submit">
                <Search size={18} /> Explore stays
              </button>
            </form>

            <div className="rh-trust-line">
              <BadgeCheck size={16} />
              Verified hotel details
              <span />
              Secure booking experience
            </div>
          </div>

          <div className="rh-hero-art">
            <div className="rh-art-main" />
            <div className="rh-art-note">
              <span>YOUR NEXT ESCAPE</span>
              <strong>Comfort, curated.</strong>
            </div>
            <div className="rh-art-orbit" />
          </div>
        </section>

        <section className="rh-benefits">
          <div>
            <span className="rh-benefit-icon"><Building2 /></span>
            <span>
              <strong>Multiple hotels</strong>
              <small>Explore stays in different cities</small>
            </span>
          </div>

          <div>
            <span className="rh-benefit-icon"><ShieldCheck /></span>
            <span>
              <strong>Booking confidence</strong>
              <small>Clear room and booking details</small>
            </span>
          </div>

          <div>
            <span className="rh-benefit-icon"><Headphones /></span>
            <span>
              <strong>Guest support</strong>
              <small>Help when you need it</small>
            </span>
          </div>
        </section>

        <section className="rh-section">
          <div className="rh-section-heading">
            <div>
              <span className="rh-eyebrow">DISCOVER YOUR STAY</span>
              <h2>Featured hotels</h2>
              <p>Find a place that matches your plans.</p>
            </div>

            <Link href="/hotels" className="rh-view-all">
              View all hotels <ArrowRight size={17} />
            </Link>
          </div>

          {loading ? (
            <div className="rh-loading">Finding stays for you…</div>
          ) : hotels.length ? (
            <div className="rh-hotel-grid">
              {hotels.slice(0, 6).map((hotel) => (
                <HotelCard key={hotel.id} hotel={hotel} />
              ))}
            </div>
          ) : (
            <div className="rh-empty">
              <div className="rh-empty-icon">
                <Building2 size={28} />
              </div>
              <h3>Our hotel collection is growing</h3>
              <p>
                New properties will appear here as soon as they
                are added by the Raychand Hotels team.
              </p>
              <Link href="/hotels" className="rh-outline-btn">
                Browse hotel directory <ArrowRight size={16} />
              </Link>
            </div>
          )}
        </section>

        <section className="rh-cta">
          <div>
            <span className="rh-eyebrow">
              THE RAYCHAND HOTELS EXPERIENCE
            </span>
            <h2>Your journey deserves<br />a better stay.</h2>
            <p>
              Search destinations, explore properties and find
              the right room for every trip.
            </p>
          </div>

          <Link href="/hotels" className="rh-cta-btn">
            Explore all hotels <ArrowRight size={18} />
          </Link>
        </section>
      </main>

      <style jsx>{`
        .rh-home {
          max-width: 1450px;
          margin: 0 auto;
          color: var(--text);
        }

        .rh-hero {
          position: relative;
          isolation: isolate;
          overflow: hidden;
          min-height: 510px;
          border-radius: 28px;
          padding: 64px 6%;
          display: grid;
          grid-template-columns: 1.05fr .95fr;
          align-items: center;
          background: linear-gradient(118deg,#10231f,#163d35 54%,#245f50);
          color: #fff;
          box-shadow: 0 24px 60px rgba(9,39,31,.18);
        }

        .rh-hero-glow {
          position: absolute;
          width: 520px;
          height: 520px;
          border-radius: 50%;
          background: rgba(155,205,165,.14);
          filter: blur(4px);
          right: 20%;
          top: -300px;
          z-index: -1;
        }

        .rh-hero-copy { max-width: 650px; z-index: 2; }

        .rh-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 2px;
          color: #a8d7bd;
        }

        .rh-hero h1 {
          font-size: clamp(42px,5.5vw,72px);
          line-height: 1.02;
          letter-spacing: -2.5px;
          margin: 22px 0 18px;
          font-weight: 800;
        }

        .rh-hero h1 em {
          font-family: Georgia,serif;
          font-weight: 400;
          color: #b8dfc5;
        }

        .rh-hero-copy > p {
          font-size: 16px;
          line-height: 1.8;
          color: #d0dfd8;
          max-width: 500px;
          margin-bottom: 28px;
        }

        .rh-search {
          display: flex;
          align-items: center;
          gap: 12px;
          background: #fff;
          color: #19332c;
          padding: 8px 8px 8px 18px;
          border-radius: 14px;
          max-width: 590px;
          box-shadow: 0 12px 30px rgba(0,0,0,.16);
        }

        .rh-search input {
          border: 0;
          outline: 0;
          min-width: 0;
          flex: 1;
          color: #19332c;
          background: transparent;
          font-size: 14px;
        }

        .rh-search button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border: 0;
          border-radius: 10px;
          padding: 14px 18px;
          background: #c6e5cf;
          color: #173a30;
          font-weight: 800;
          white-space: nowrap;
        }

        .rh-trust-line {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 18px;
          color: #c8ddd2;
          font-size: 12px;
        }

        .rh-trust-line span {
          height: 4px;
          width: 4px;
          border-radius: 50%;
          background: #9bc9ad;
          margin: 0 4px;
        }

        .rh-hero-art {
          position: relative;
          min-height: 390px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .rh-art-main {
          width: 78%;
          height: 340px;
          border-radius: 160px 160px 26px 26px;
          background:
            linear-gradient(180deg,rgba(255,255,255,.06),rgba(0,0,0,.12)),
            url('https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1100&q=85')
            center/cover;
          box-shadow: 0 30px 60px rgba(0,0,0,.28);
          border: 1px solid rgba(255,255,255,.25);
          transform: rotate(2deg);
        }

        .rh-art-note {
          position: absolute;
          left: 0;
          bottom: 26px;
          background: #f4f0e7;
          color: #1c3930;
          padding: 18px 22px;
          border-radius: 14px;
          box-shadow: 0 15px 35px rgba(0,0,0,.22);
          transform: rotate(-3deg);
        }

        .rh-art-note span {
          display: block;
          font-size: 9px;
          letter-spacing: 1.7px;
          font-weight: 800;
          color: #658071;
        }

        .rh-art-note strong {
          display: block;
          font-family: Georgia,serif;
          font-size: 21px;
          margin-top: 5px;
        }

        .rh-art-orbit {
          position: absolute;
          right: 4%;
          top: 10%;
          width: 80px;
          height: 80px;
          border: 1px solid rgba(207,235,215,.45);
          border-radius: 50%;
        }

        .rh-benefits {
          display: grid;
          grid-template-columns: repeat(3,1fr);
          gap: 14px;
          margin: 22px 0 64px;
        }

        .rh-benefits > div {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 20px;
          border: 1px solid var(--border);
          background: var(--surface);
          border-radius: 16px;
        }

        .rh-benefit-icon {
          width: 44px;
          height: 44px;
          border-radius: 13px;
          background: var(--accent-light);
          color: var(--accent);
          display: grid;
          place-items: center;
        }

        .rh-benefits strong,.rh-benefits small { display: block; }
        .rh-benefits strong { font-size: 14px; }
        .rh-benefits small {
          font-size: 11px;
          color: var(--muted);
          margin-top: 3px;
        }

        .rh-section { padding: 10px 0 60px; }

        .rh-section-heading {
          display: flex;
          align-items: end;
          justify-content: space-between;
          margin-bottom: 24px;
        }

        .rh-section-heading h2 {
          font-size: 34px;
          letter-spacing: -1px;
          margin: 8px 0 4px;
        }

        .rh-section-heading p {
          color: var(--muted);
          font-size: 14px;
        }

        .rh-view-all {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--accent);
          font-size: 13px;
          font-weight: 800;
          padding: 10px 0;
        }

        .rh-hotel-grid {
          display: grid;
          grid-template-columns: repeat(3,minmax(0,1fr));
          gap: 20px;
        }

        .rh-loading,.rh-empty {
          padding: 54px 24px;
          text-align: center;
          border: 1px dashed var(--border);
          border-radius: 20px;
          background: var(--surface);
        }

        .rh-empty-icon {
          margin: 0 auto 14px;
          width: 56px;
          height: 56px;
          border-radius: 17px;
          display: grid;
          place-items: center;
          background: var(--accent-light);
          color: var(--accent);
        }

        .rh-empty h3 { font-size: 20px; margin-bottom: 8px; }
        .rh-empty p {
          color: var(--muted);
          font-size: 14px;
          max-width: 460px;
          margin: 0 auto 20px;
        }

        .rh-outline-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          border: 1px solid var(--border);
          padding: 12px 16px;
          border-radius: 10px;
          font-weight: 700;
          font-size: 13px;
        }

        .rh-cta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          padding: 44px 5%;
          border-radius: 22px;
          background: #f0f3eb;
          color: #18362d;
          margin-bottom: 35px;
        }

        .rh-cta h2 {
          font-family: Georgia,serif;
          font-size: clamp(30px,4vw,44px);
          line-height: 1.1;
          margin: 12px 0;
        }

        .rh-cta p { color: #63756a; font-size: 14px; }

        .rh-cta-btn {
          display: flex;
          align-items: center;
          gap: 10px;
          background: #173c32;
          color: white;
          border-radius: 12px;
          padding: 16px 22px;
          font-weight: 800;
          white-space: nowrap;
        }

        @media(max-width:900px) {
          .rh-hero {
            grid-template-columns: 1fr;
            padding: 42px 7%;
            min-height: 0;
          }
          .rh-hero-art { min-height: 280px; margin-top: 24px; }
          .rh-art-main { height: 260px; width: 70%; }
          .rh-hotel-grid { grid-template-columns: repeat(2,minmax(0,1fr)); }
        }

        @media(max-width:600px) {
          .rh-hero { border-radius: 20px; padding: 34px 20px; }
          .rh-hero h1 { letter-spacing: -1.5px; }
          .rh-search { flex-wrap: wrap; }
          .rh-search input { min-height: 42px; }
          .rh-search button { width: 100%; }
          .rh-trust-line { flex-wrap: wrap; }
          .rh-benefits { grid-template-columns: 1fr; margin-bottom: 42px; }
          .rh-benefits > div { padding: 14px; }
          .rh-section-heading {
            align-items: start;
            gap: 10px;
            flex-direction: column;
          }
          .rh-section-heading h2 { font-size: 28px; }
          .rh-hotel-grid { grid-template-columns: 1fr; }
          .rh-cta {
            align-items: flex-start;
            flex-direction: column;
            padding: 30px 22px;
          }
          .rh-cta-btn { width: 100%; justify-content: center; }
        }
      `}</style>
    </AppShell>
  );
}
