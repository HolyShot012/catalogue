import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { CONTACT, NAV_LINKS } from '../config';
import { SearchIcon, ZaloLink } from './ui';

const Header: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/san-pham?q=${encodeURIComponent(q)}` : '/san-pham');
    setQuery('');
  };

  return (
    <>
      <div className="topbar">
        <div className="wrap">
          <span>149 Bùi Thanh Khiết, Tân Túc, Bình Chánh, TP.HCM · Giao hàng toàn quốc</span>
          <span className="phones">
            <a href={CONTACT.phoneHref}>{CONTACT.phone} (Mr. Phong)</a>
            <a href={CONTACT.phone2Href}>{CONTACT.phone2} (Mr. Vũ)</a>
          </span>
        </div>
      </div>
      <header className="header">
        <div className="wrap">
          <Link className="brand" to="/">
            <img src="/logo.png" alt="Logo Đại Lộc Phát" width={44} height={44} />
            <span className="brand-name"><b>ĐẠI LỘC PHÁT</b><small>Phụ tùng động cơ xe tải</small></span>
          </Link>
          <nav className={open ? 'nav open' : 'nav'} id="nav" aria-label="Chính">
            {NAV_LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.to === '/'} onClick={() => setOpen(false)}>{link.title}</NavLink>
            ))}
          </nav>
          <form className="search" role="search" onSubmit={search}>
            <SearchIcon />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Tìm phụ tùng" placeholder="Tìm: piston, NT855…" />
          </form>
          <ZaloLink className="btn btn-accent">Báo giá qua Zalo</ZaloLink>
          <button
            className="menu-btn"
            type="button"
            aria-label={open ? 'Đóng menu' : 'Mở menu'}
            aria-expanded={open}
            aria-controls="nav"
            onClick={() => setOpen(!open)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d={open ? 'M6 6l12 12M18 6L6 18' : 'M4 7h16M4 12h16M4 17h16'} />
            </svg>
          </button>
        </div>
      </header>
    </>
  );
};

export default Header;
