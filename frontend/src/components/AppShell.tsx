
"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu, X, Hotel, Search, UserRound, ChevronDown
} from "lucide-react";
import Sidebar from "./Sidebar";

export default function AppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileMenu, setMobileMenu] = useState(false);

  const isAdmin = pathname.startsWith("/admin");
  const isManager = pathname.startsWith("/manager");

  const isAccountPage =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/profile") ||
    pathname.startsWith("/notifications");

  const showWorkspace = isAdmin || isManager || isAccountPage;

  if (showWorkspace) {
    return (
      <div className="app-shell">
        <Suspense fallback={<aside className="sidebar" />}>
          <Sidebar />
        </Suspense>
        <main className="workspace">
          {children}
        </main>
      </div>
    );
  }

  return (
    <div className="rh-public">
      <header className="rh-header">
        <Link href="/" className="rh-logo">
          <span className="rh-logo-icon">
            <Hotel size={23} />
          </span>
          <span>
            <strong>RAYCHAND</strong>
            <small>HOTELS & RESORTS</small>
          </span>
        </Link>

        <nav className={`rh-nav ${mobileMenu ? "rh-nav-open" : ""}`}>
          <Link href="/" onClick={() => setMobileMenu(false)}>
            Home
          </Link>
          <Link href="/hotels" onClick={() => setMobileMenu(false)}>
            Hotels
          </Link>
          <Link href="/destinations" onClick={() => setMobileMenu(false)}>
            Destinations
          </Link>
          <Link href="/packages" onClick={() => setMobileMenu(false)}>
            Packages
          </Link>
          <Link href="/about" onClick={() => setMobileMenu(false)}>
            About Us
          </Link>
          <Link href="/contact" onClick={() => setMobileMenu(false)}>
            Contact
          </Link>
        </nav>

        <div className="rh-header-actions">
          <Link href="/hotels" className="rh-search-btn">
            <Search size={17} />
            <span>Explore</span>
          </Link>
          <Link href="/auth/login" className="rh-login-btn">
            <UserRound size={17} />
            <span>Sign In</span>
          </Link>
        </div>

        <button
          className="rh-mobile-toggle"
          onClick={() => setMobileMenu(!mobileMenu)}
          aria-label="Toggle navigation"
        >
          {mobileMenu ? <X /> : <Menu />}
        </button>
      </header>

      <main className="rh-public-content">
        {children}
      </main>

      <footer className="rh-footer">
        <div className="rh-footer-brand">
          <Hotel size={25} />
          <div>
            <strong>RAYCHAND HOTELS</strong>
            <small>Discover better stays.</small>
          </div>
        </div>
        <div className="rh-footer-links">
          <Link href="/hotels">Hotels</Link>
          <Link href="/destinations">Destinations</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </div>
        <p>© {new Date().getFullYear()} Raychand Hotels. All rights reserved.</p>
      </footer>

      <style jsx>{`
        .rh-public {
          min-height: 100vh;
          background: var(--bg);
          color: var(--text);
        }

        .rh-header {
          position: sticky;
          top: 0;
          z-index: 100;
          height: 78px;
          padding: 0 5%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          background: rgba(255,255,255,.94);
          backdrop-filter: blur(18px);
          border-bottom: 1px solid #e8ebe5;
        }

        .rh-logo {
          display: flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
          color: #173d32;
          flex-shrink: 0;
        }

        .rh-logo-icon {
          width: 42px;
          height: 42px;
          display: grid;
          place-items: center;
          border-radius: 13px;
          color: white;
          background: #174b3d;
        }

        .rh-logo strong,
        .rh-logo small {
          display: block;
        }

        .rh-logo strong {
          font-size: 15px;
          letter-spacing: 1.8px;
        }

        .rh-logo small {
          font-size: 8px;
          letter-spacing: 2px;
          margin-top: 4px;
        }

        .rh-nav {
          display: flex;
          align-items: center;
          gap: clamp(13px,2vw,30px);
        }

        .rh-nav a {
          color: #344a40;
          font-size: 13px;
          font-weight: 650;
          text-decoration: none;
          transition: color .2s ease;
        }

        .rh-nav a:hover {
          color: #b28a49;
        }

        .rh-header-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .rh-search-btn,
        .rh-login-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 11px 15px;
          border-radius: 9px;
          font-size: 12px;
          font-weight: 750;
          text-decoration: none;
        }

        .rh-search-btn {
          color: #174b3d;
          border: 1px solid #dce6df;
        }

        .rh-login-btn {
          background: #174b3d;
          color: white;
        }

        .rh-mobile-toggle {
          display: none;
          border: 0;
          background: transparent;
          color: #174b3d;
          padding: 8px;
        }

        .rh-public-content {
          width: 100%;
          min-height: 65vh;
        }

        .rh-footer {
          padding: 42px 5% 25px;
          background: #102c25;
          color: white;
          margin-top: 55px;
        }

        .rh-footer-brand {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .rh-footer-brand strong,
        .rh-footer-brand small {
          display: block;
        }

        .rh-footer-brand small {
          color: #b6c9be;
          margin-top: 5px;
          font-size: 12px;
        }

        .rh-footer-links {
          display: flex;
          flex-wrap: wrap;
          gap: 22px;
          margin: 26px 0;
        }

        .rh-footer-links a {
          color: #d3e0d8;
          font-size: 13px;
          text-decoration: none;
        }

        .rh-footer p {
          color: #9bb3a5;
          font-size: 11px;
          border-top: 1px solid #315047;
          padding-top: 20px;
        }

        @media(max-width: 900px) {
          .rh-header {
            height: 68px;
          }

          .rh-nav {
            gap: 12px;
          }

          .rh-nav a {
            font-size: 11px;
          }
        }

        @media(max-width: 700px) {
          .rh-header {
            padding: 0 16px;
          }

          .rh-header-actions {
            margin-left: auto;
          }

          .rh-search-btn {
            display: none;
          }

          .rh-login-btn {
            padding: 9px 11px;
            font-size: 11px;
          }

          .rh-mobile-toggle {
            display: block;
          }

          .rh-nav {
            position: absolute;
            top: 68px;
            left: 0;
            right: 0;
            display: none;
            flex-direction: column;
            align-items: stretch;
            gap: 0;
            padding: 10px 20px 18px;
            background: white;
            box-shadow: 0 15px 25px rgba(0,0,0,.09);
          }

          .rh-nav.rh-nav-open {
            display: flex;
          }

          .rh-nav a {
            padding: 14px 5px;
            font-size: 14px;
            border-bottom: 1px solid #edf0eb;
          }

          .rh-logo strong {
            font-size: 13px;
          }

          .rh-logo small {
            font-size: 7px;
          }
        }
      `}</style>
    </div>
  );
}
