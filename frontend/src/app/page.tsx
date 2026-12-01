
"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import Link from "next/link";
import {
  Search, MapPin, CalendarDays, Users, BedDouble,
  Star, Wifi, ShieldCheck, Headphones, ArrowRight,
  Sparkles, Coffee, Waves, ChevronRight
} from "lucide-react";
import { getFileUrl } from "@/lib/utils";

type Hotel = {
  id: string;
  name: string;
  address?: string;
  description?: string;
  starRating?: number;
  averageRating?: number;
  minPrice?: number;
  city?: { name?: string };
  primaryImage?: { url: string } | null;
  roomCount?: number;
  availableRooms?: number;
  availablePrice?: number;
};

const today = new Date().toISOString().slice(0, 10);
const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

export default function HomePage() {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [results, setResults] = useState<Hotel[]>([]);
  const [destination, setDestination] = useState("");
  const [checkIn, setCheckIn] = useState(today);
  const [checkOut, setCheckOut] = useState(tomorrow);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [rooms, setRooms] = useState(1);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/hotels?limit=6&sortBy=rating")
      .then((res) => setHotels(res.data.data || []))
      .catch(() => setHotels([]));
  }, []);

  async function searchAvailability(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (checkIn < today || checkOut <= checkIn) {
      setError("कृपया सही Check-in और Check-out तारीख चुनें।");
      return;
    }

    setLoading(true);
    setSearched(true);
    setResults([]);

    try {
      const hotelResponse = await api.get("/hotels", {
        params: {
          query: destination.trim() || undefined,
          limit: 30,
          sortBy: "rating"
        }
      });

      const hotelList: Hotel[] = hotelResponse.data.data || [];

      const checked = await Promise.all(
        hotelList.map(async (hotel) => {
          try {
            const roomResponse = await api.get(
              `/rooms/hotel/${hotel.id}`,
              { params: { status: "AVAILABLE" } }
            );

            const roomList = roomResponse.data.data || [];

            const availability = await Promise.all(
              roomList.map(async (room: any) => {
                try {
                  const response = await api.get("/rooms/availability", {
                    params: {
                      roomId: room.id,
                      checkIn,
                      checkOut
                    }
                  });

                  return {
                    ...room,
                    available: response.data.data?.available === true
                  };
                } catch {
                  return { ...room, available: false };
                }
              })
            );

            const freeRooms = availability.filter(
              (room: any) => room.available
            );

            return {
              ...hotel,
              availableRooms: freeRooms.length,
              availablePrice: freeRooms.length
                ? Math.min(...freeRooms.map((r: any) => Number(r.price)))
                : 0
            };
          } catch {
            return { ...hotel, availableRooms: 0, availablePrice: 0 };
          }
        })
      );

      setResults(checked.filter(
        hotel => (hotel.availableRooms || 0) >= rooms
      ));
    } catch {
      setError("होटल की जानकारी लोड नहीं हो सकी। कृपया दोबारा कोशिश करें।");
    } finally {
      setLoading(false);
    }
  }

  const HotelCard = ({ hotel }: { hotel: Hotel }) => {
    const image = hotel.primaryImage?.url
      ? getFileUrl(hotel.primaryImage.url)
      : "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=900";

    return (
      <article className="hotel-card">
        <Link href={`/hotels/${hotel.id}`} className="hotel-image">
          <img src={image} alt={hotel.name} />
          <span className="image-tag">
            <Sparkles size={13} /> Recommended
          </span>
        </Link>

        <div className="hotel-info">
          <div className="hotel-title-line">
            <h3>{hotel.name}</h3>
            <span className="rating">
              <Star size={14} fill="#e6ad49" color="#e6ad49" />
              {hotel.averageRating || hotel.starRating || "New"}
            </span>
          </div>

          <p className="hotel-location">
            <MapPin size={15} />
            {[hotel.city?.name, hotel.address].filter(Boolean).join(", ")}
          </p>

          <div className="hotel-amenities">
            <span><Wifi size={14}/> Wi-Fi</span>
            <span><Coffee size={14}/> Comfort</span>
            <span><ShieldCheck size={14}/> Stay</span>
          </div>

          <div className="hotel-bottom">
            <div>
              <small>Starting from</small>
              <strong>₹{Number(hotel.availablePrice || hotel.minPrice || 0).toLocaleString("en-IN")}</strong>
              <small>/ night</small>
            </div>
            <Link href={`/hotels/${hotel.id}`} className="hotel-button">
              View Rooms <ArrowRight size={15}/>
            </Link>
          </div>
        </div>
      </article>
    );
  };

  return (
    <main className="home">

      {/* HERO */}
      <section className="hero">
        <div className="hero-image" />
        <div className="hero-content">
          <div className="brand">
            <span className="brand-icon">R</span>
            <span>
              <b>RAYCHAND HOTELS</b>
              <small>STAYS • EXPERIENCES • MEMORIES</small>
            </span>
          </div>

          <span className="hero-label">
            <Sparkles size={14}/> DISCOVER INDIA WITH US
          </span>

          <h1>Find a stay<br/>worth <em>remembering.</em></h1>

          <p>
            Discover beautiful hotels, comfortable rooms and
            unforgettable stays across India.
          </p>

          <div className="hero-points">
            <span><ShieldCheck size={16}/> Trusted stays</span>
            <span><Star size={16}/> Quality hotels</span>
          </div>
        </div>
      </section>

      {/* BOOKING SEARCH */}
      <section className="booking-wrap">
        <div className="booking-heading">
          <span className="section-label">PLAN YOUR JOURNEY</span>
          <h2>Where would you like to stay?</h2>
          <p>Choose your dates and find available rooms.</p>
        </div>

        <form className="booking-form" onSubmit={searchAvailability}>
          <label className="field destination-field">
            <span><MapPin size={17}/> DESTINATION</span>
            <input
              value={destination}
              onChange={e => setDestination(e.target.value)}
              placeholder="City or hotel name"
            />
          </label>

          <label className="field">
            <span><CalendarDays size={17}/> CHECK-IN</span>
            <input
              type="date"
              min={today}
              value={checkIn}
              onChange={e => setCheckIn(e.target.value)}
              required
            />
          </label>

          <label className="field">
            <span><CalendarDays size={17}/> CHECK-OUT</span>
            <input
              type="date"
              min={checkIn}
              value={checkOut}
              onChange={e => setCheckOut(e.target.value)}
              required
            />
          </label>

          <label className="field">
            <span><Users size={17}/> ADULTS</span>
            <select value={adults} onChange={e => setAdults(Number(e.target.value))}>
              {[1,2,3,4,5,6,7,8].map(n => <option key={n} value={n}>{n} Adults</option>)}
            </select>
          </label>

          <label className="field">
            <span><Users size={17}/> CHILDREN</span>
            <select value={children} onChange={e => setChildren(Number(e.target.value))}>
              {[0,1,2,3,4,5].map(n => <option key={n} value={n}>{n} Children</option>)}
            </select>
          </label>

          <label className="field">
            <span><BedDouble size={17}/> ROOMS</span>
            <select value={rooms} onChange={e => setRooms(Number(e.target.value))}>
              {[1,2,3,4,5].map(n => <option key={n} value={n}>{n} Rooms</option>)}
            </select>
          </label>

          <button className="search-button" type="submit" disabled={loading}>
            <Search size={19}/>
            {loading ? "Checking..." : "Check Availability"}
          </button>
        </form>

        {error && <p className="error-message">{error}</p>}

        {searched && (
          <section className="search-results" id="availability-results">
            <div className="results-heading">
              <div>
                <span className="section-label">YOUR SEARCH RESULTS</span>
                <h2>Available stays</h2>
                <p>{adults} Adults · {children} Children · {rooms} Rooms</p>
              </div>
              <span className="date-summary">{checkIn} → {checkOut}</span>
            </div>

            {loading ? (
              <div className="empty-state">Checking available rooms...</div>
            ) : results.length ? (
              <div className="hotel-grid">
                {results.map(hotel => (
                  <HotelCard key={hotel.id} hotel={hotel}/>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <BedDouble size={34}/>
                <h3>No available rooms found</h3>
                <p>Try another destination or different dates.</p>
              </div>
            )}
          </section>
        )}
      </section>

      {/* BENEFITS */}
      <section className="benefits">
        <div><ShieldCheck/><b>Trusted stays</b><small>Hotel details in one place</small></div>
        <div><Headphones/><b>Guest assistance</b><small>Support when you need it</small></div>
        <div><BedDouble/><b>Room choices</b><small>Find a stay that fits</small></div>
        <div><Waves/><b>Great experiences</b><small>Make every trip special</small></div>
      </section>

      {/* FEATURED HOTELS */}
      {!searched && (
        <section className="section">
          <div className="section-heading">
            <div>
              <span className="section-label">HANDPICKED FOR YOU</span>
              <h2>Featured hotels</h2>
              <p>Explore places to make your stay memorable.</p>
            </div>
          </div>

          {hotels.length ? (
            <div className="hotel-grid">
              {hotels.map(hotel => (
                <HotelCard key={hotel.id} hotel={hotel}/>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              Hotel listings will appear here when properties are added.
            </div>
          )}
        </section>
      )}

      {/* EXPERIENCE BANNER */}
      <section className="experience">
        <div>
          <span className="section-label">THE RAYCHAND EXPERIENCE</span>
          <h2>Travel more.<br/>Worry less.</h2>
          <p>Find your next destination and make every journey count.</p>
        </div>
        <a href="#top" className="experience-button">
          Explore your stay <ChevronRight size={18}/>
        </a>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-main">
          <div className="footer-brand">
            <div className="brand">
              <span className="brand-icon">R</span>
              <span>
                <b>RAYCHAND HOTELS</b>
                <small>STAYS • EXPERIENCES • MEMORIES</small>
              </span>
            </div>
            <p>
              Discover comfortable stays and memorable
              experiences with Raychand Hotels.
            </p>
          </div>

          <div className="footer-column">
            <h4>GUEST HELP</h4>
            <Link href="/contact">Contact Us</Link>
            <Link href="/help">Help & Support</Link>
            <Link href="/faq">Frequently Asked Questions</Link>
          </div>

          <div className="footer-column">
            <h4>POLICIES</h4>
            <Link href="/cancellation">Cancellation Policy</Link>
            <Link href="/refund-policy">Refund Policy</Link>
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/terms">Terms & Conditions</Link>
          </div>

          <div className="footer-column">
            <h4>RAYCHAND HOTELS</h4>
            <a href="mailto:raychandenterprises@gmail.com">Email Us</a>
            <a href="tel:+919518829936">Call Us</a>
            <span>India · INR ₹</span>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Raychand Hotels. All rights reserved.</span>
          <span>Made for better journeys in India.</span>
        </div>
      </footer>

      <style jsx>{`
        .home { background:#f7f7f3; color:#1b3029; overflow:hidden; }
        .hero {
          min-height:540px; position:relative; isolation:isolate;
          display:flex; align-items:center; padding:55px max(7%, calc((100% - 1250px)/2));
          color:white; background:#173c32; overflow:hidden;
        }
        .hero-image {
          position:absolute; inset:0; z-index:-2;
          background:
            linear-gradient(90deg,rgba(9,31,25,.94),rgba(10,37,29,.78) 48%,rgba(10,30,24,.15)),
            url("https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1800&q=90") center/cover;
          animation:heroZoom 18s ease-in-out infinite alternate;
        }
        .hero:after {
          content:""; position:absolute; inset:0; z-index:-1;
          background:linear-gradient(0deg,rgba(7,25,20,.25),transparent 50%);
        }
        @keyframes heroZoom { from{transform:scale(1)} to{transform:scale(1.08)} }
        .hero-content { max-width:670px; }
        .brand { display:flex; align-items:center; gap:12px; margin-bottom:65px; }
        .brand-icon {
          width:45px;height:45px;border-radius:13px;background:#c9a66b;
          display:grid;place-items:center;color:#19382e;font-size:25px;font-weight:900;
          font-family:Georgia,serif;
        }
        .brand b,.brand small {display:block}
        .brand b {font-size:15px;letter-spacing:2px}
        .brand small {font-size:8px;letter-spacing:1.6px;margin-top:4px;color:#d6c5a5}
        .hero-label,.section-label {
          color:#b99a67;font-size:10px;font-weight:850;letter-spacing:2px;
          display:flex;align-items:center;gap:8px;
        }
        .hero h1 {
          font-size:clamp(46px,6.8vw,82px);line-height:1.03;
          letter-spacing:-3px;margin:22px 0;font-weight:750;
        }
        .hero h1 em {font-family:Georgia,serif;color:#d7bd91;font-weight:400}
        .hero-content>p {font-size:16px;line-height:1.8;color:#e0e8e2;max-width:490px}
        .hero-points {display:flex;gap:25px;margin-top:28px;font-size:12px;color:#e8e6da}
        .hero-points span {display:flex;align-items:center;gap:8px}
        .booking-wrap {
          max-width:1220px;margin:-48px auto 0;position:relative;z-index:3;
          background:white;padding:30px;border-radius:19px;
          box-shadow:0 22px 65px rgba(27,48,41,.13);
        }
        .booking-heading h2,.section-heading h2,.results-heading h2 {
          font-size:27px;letter-spacing:-.8px;margin:7px 0 3px;
        }
        .booking-heading p,.section-heading p,.results-heading p {font-size:13px;color:#7a8580}
        .booking-form {
          display:grid;grid-template-columns:repeat(6,minmax(0,1fr));
          gap:12px;margin-top:23px;
        }
        .field {
          display:flex;flex-direction:column;gap:9px;padding:13px;
          border:1px solid #e5e9e5;border-radius:10px;min-width:0;
          background:#fbfcfa;
        }
        .field span {display:flex;align-items:center;gap:6px;color:#718079;font-size:9px;font-weight:850;letter-spacing:.8px}
        .field span :global(svg) {color:#b28e57}
        .field input,.field select {
          width:100%;min-width:0;border:0;outline:0;background:transparent;
          color:#20372e;font-size:12px;font-weight:650;
        }
        .destination-field {grid-column:span 2}
        .search-button {
          grid-column:span 6;display:flex;align-items:center;justify-content:center;gap:10px;
          padding:16px;border-radius:10px;background:#173e32;color:white;
          font-size:13px;font-weight:800;transition:.2s;
        }
        .search-button:hover {background:#285b49;transform:translateY(-2px)}
        .search-button:disabled {opacity:.6}
        .error-message {color:#b42318;margin-top:14px;font-size:13px}
        .search-results {margin-top:35px;padding-top:25px;border-top:1px solid #e9ede8}
        .results-heading {display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;gap:12px}
        .date-summary {font-size:11px;color:#52665b;background:#edf4ee;padding:9px 12px;border-radius:8px}
        .benefits {
          max-width:1220px;margin:35px auto 65px;display:grid;
          grid-template-columns:repeat(4,1fr);gap:13px;padding:0 12px;
        }
        .benefits>div {
          background:white;border:1px solid #e9ede8;border-radius:13px;padding:19px;
          display:grid;grid-template-columns:35px 1fr;column-gap:10px;align-items:center;
        }
        .benefits :global(svg) {grid-row:span 2;color:#b18d57;width:23px}
        .benefits b {font-size:12px}
        .benefits small {font-size:10px;color:#87918b}
        .section {max-width:1220px;margin:0 auto 75px;padding:0 12px}
        .section-heading {margin-bottom:25px}
        .hotel-grid {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}
        .hotel-card {
          background:white;border-radius:15px;overflow:hidden;
          border:1px solid #e8ece7;transition:transform .25s,box-shadow .25s;
        }
        .hotel-card:hover {transform:translateY(-5px);box-shadow:0 18px 38px rgba(20,50,38,.12)}
        .hotel-image {height:220px;display:block;position:relative;overflow:hidden;background:#e9eee9}
        .hotel-image img {width:100%;height:100%;object-fit:cover;transition:transform .5s}
        .hotel-card:hover .hotel-image img {transform:scale(1.06)}
        .image-tag {
          position:absolute;left:13px;top:13px;background:white;color:#294538;
          padding:7px 10px;border-radius:7px;font-size:9px;font-weight:800;
          display:flex;gap:5px;align-items:center;
        }
        .hotel-info {padding:17px}
        .hotel-title-line {display:flex;justify-content:space-between;gap:8px}
        .hotel-title-line h3 {font-size:16px;line-height:1.4}
        .rating {display:flex;align-items:center;gap:4px;font-size:11px;font-weight:800;white-space:nowrap}
        .hotel-location {display:flex;gap:6px;align-items:flex-start;margin-top:10px;color:#7c8881;font-size:11px}
        .hotel-location :global(svg) {flex-shrink:0}
        .hotel-amenities {display:flex;gap:13px;margin:17px 0;color:#748078;font-size:10px}
        .hotel-amenities span {display:flex;gap:4px;align-items:center}
        .hotel-bottom {border-top:1px solid #edf0eb;padding-top:14px;display:flex;justify-content:space-between;align-items:center;gap:8px}
        .hotel-bottom small {display:block;color:#8b958e;font-size:9px}
        .hotel-bottom strong {font-size:20px;color:#1d4234}
        .hotel-button,.experience-button {
          background:#173e32;color:white;border-radius:8px;padding:11px 13px;
          display:flex;align-items:center;gap:7px;font-size:10px;font-weight:800;white-space:nowrap;
        }
        .emp
