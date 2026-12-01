
"use client";

import Link from "next/link";
import { Star, MapPin, Heart } from "lucide-react";
import { useState } from "react";
import { getFileUrl } from "@/lib/utils";

interface HotelCardProps {
  hotel: {
    id: string;
    name: string;
    address?: string;
    starRating?: number;
    averageRating?: number;
    minPrice?: number;
    images?: { url: string }[];
    primaryImage?: { url: string } | null;
    city?: { name: string };
    _count?: { reviews: number };
  };
}

export default function HotelCard({ hotel }: HotelCardProps) {
  const [isFavorite, setIsFavorite] = useState(false);

  const imagePath =
    hotel.primaryImage?.url || hotel.images?.[0]?.url;

  const imageUrl = imagePath ? getFileUrl(imagePath) : "";

  return (
    <article className="hotel-card">
      <div className="hotel-card-image">
        <Link href={`/hotels/${hotel.id}`} className="hotel-image-link">
          {imageUrl ? (
            <img src={imageUrl} alt={hotel.name} />
          ) : (
            <div className="hotel-no-image">
              <span>Hotel Image</span>
            </div>
          )}
        </Link>

        <button
          type="button"
          aria-label="Add to favorites"
          className="hotel-favorite"
          onClick={() => setIsFavorite(!isFavorite)}
        >
          <Heart
            size={19}
            fill={isFavorite ? "#ef4444" : "none"}
            color={isFavorite ? "#ef4444" : "#555"}
          />
        </button>

        {hotel.starRating ? (
          <span className="hotel-star-badge">
            {hotel.starRating} Star Hotel
          </span>
        ) : null}
      </div>

      <div className="hotel-card-body">
        <div className="hotel-card-title-row">
          <Link href={`/hotels/${hotel.id}`}>
            <h3 className="hotel-card-title">{hotel.name}</h3>
          </Link>

          <div className="hotel-rating">
            <Star size={15} fill="#f5b942" color="#f5b942" />
            <span>{hotel.averageRating || "New"}</span>
          </div>
        </div>

        <div className="hotel-card-location">
          <MapPin size={15} />
          <span>
            {[hotel.city?.name, hotel.address]
              .filter(Boolean)
              .join(", ") || "Location not available"}
          </span>
        </div>

        <div className="hotel-card-stars">
          {Array.from(
            { length: Math.min(hotel.starRating || 0, 5) },
            (_, index) => (
              <Star
                key={index}
                size={13}
                fill="#f5b942"
                color="#f5b942"
              />
            )
          )}
        </div>

        <div className="hotel-card-price">
          <div>
            {hotel.minPrice != null ? (
              <>
                <strong>${hotel.minPrice}</strong>
                <span>/ night</span>
              </>
            ) : (
              <strong>Contact Hotel</strong>
            )}
          </div>
          <span className="hotel-reviews">
            {hotel._count?.reviews ?? 0} reviews
          </span>
        </div>
      </div>

      <style jsx>{`
        .hotel-card {
          overflow: hidden;
          border: 1px solid var(--border);
          border-radius: 16px;
          background: var(--surface);
          transition: transform .25s ease, box-shadow .25s ease;
        }
        .hotel-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 14px 35px rgba(0,0,0,.11);
        }
        .hotel-card-image {
          height: 205px;
          position: relative;
          overflow: hidden;
          background: #e9edf2;
        }
        .hotel-image-link, .hotel-card-image img {
          display: block;
          width: 100%;
          height: 100%;
        }
        .hotel-card-image img {
          object-fit: cover;
          transition: transform .4s ease;
        }
        .hotel-card:hover .hotel-card-image img {
          transform: scale(1.05);
        }
        .hotel-no-image {
          height: 100%;
          display: grid;
          place-items: center;
          color: #687386;
        }
        .hotel-favorite {
          position: absolute;
          right: 12px;
          top: 12px;
          width: 38px;
          height: 38px;
          border: 0;
          border-radius: 50%;
          background: white;
          display: grid;
          place-items: center;
          cursor: pointer;
        }
        .hotel-star-badge {
          position: absolute;
          bottom: 12px;
          left: 12px;
          padding: 6px 10px;
          border-radius: 7px;
          background: white;
          color: #25344a;
          font-size: 11px;
          font-weight: 750;
        }
        .hotel-card-body { padding: 16px; }
        .hotel-card-title-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 10px;
        }
        .hotel-card-title {
          margin: 0;
          color: var(--text);
          font-size: 17px;
          font-weight: 750;
        }
        .hotel-rating {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 13px;
          font-weight: 700;
          white-space: nowrap;
        }
        .hotel-card-location {
          display: flex;
          gap: 6px;
          align-items: flex-start;
          margin-top: 11px;
          color: var(--muted);
          font-size: 12px;
          line-height: 1.5;
        }
        .hotel-card-location :global(svg) { flex-shrink: 0; }
        .hotel-card-stars {
          display: flex;
          gap: 2px;
          margin-top: 12px;
        }
        .hotel-card-price {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          margin-top: 15px;
          padding-top: 13px;
          border-top: 1px solid var(--border);
        }
        .hotel-card-price strong {
          font-size: 19px;
          color: var(--text);
        }
        .hotel-card-price span {
          font-size: 11px;
          color: var(--muted);
          margin-left: 4px;
        }
        .hotel-card-price .hotel-reviews { margin-left: 0; }
      `}</style>
    </article>
  );
}
