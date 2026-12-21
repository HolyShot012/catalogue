import React, { useState } from "react";
import { FaBars, FaTimes, FaPhoneAlt, FaEnvelope } from "react-icons/fa";
import { Link, NavLink } from "react-router-dom";
import { CONTACT, NAV_LINKS } from "../config";

const navClass = ({ isActive }: { isActive: boolean }) =>
  `hover:underline text-white no-underline ${isActive ? "font-bold underline" : ""}`;

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const closeMenu = () => setIsMenuOpen(false);

  return (
    <div className="w-full">
      {/* Top Contact Bar */}
      <div className="w-full bg-gray-900 text-gray-200 text-sm py-2">
        <div className="max-w-7xl mx-auto flex justify-between items-center px-5">
          <div className="flex items-center gap-4 flex-wrap">
            <a href={`mailto:${CONTACT.email}`} className="flex items-center gap-2 hover:text-white">
              <FaEnvelope size={12} />
              {CONTACT.email}
            </a>
            <a href={CONTACT.phoneHref} className="flex items-center gap-2 hover:text-white">
              <FaPhoneAlt size={12} />
              {CONTACT.phone}
            </a>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="w-full bg-gray-800 text-white p-5 z-10 top-0 relative">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link to="/" className="flex items-center gap-2.5 no-underline text-white" onClick={closeMenu}>
            <img src="/logo.png" alt="Logo Đại Lộc Phát" width={40} height={40} className="h-11 w-11 object-contain bg-white rounded-md p-0.5" />
            <span className="text-xl sm:text-2xl m-0 text-white">{CONTACT.companyName}</span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex gap-6">
            {NAV_LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.to === "/"} className={navClass}>
                {link.title}
              </NavLink>
            ))}
          </nav>

          {/* Burger Icon */}
          <button
            className="md:hidden text-white focus:outline-none"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <nav className="md:hidden bg-gray-800 z-20 flex flex-col items-center gap-4 py-4 absolute top-full left-0 w-full border-t border-gray-700">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                className={(state) => `${navClass(state)} text-lg`}
                onClick={closeMenu}
              >
                {link.title}
              </NavLink>
            ))}
          </nav>
        )}
      </header>
    </div>
  );
};

export default Header;
