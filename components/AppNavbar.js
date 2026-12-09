'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const LINKS = [
  { href: '/', label: 'Pulpit' },
  { href: '/zgloszenia', label: 'Zgłoszenia' },
];

function isActive(pathname, href) {
  if (href === '/') return pathname === '/';
  return (pathname === href || pathname.startsWith(`${href}/`)) && pathname !== '/zgloszenia/nowe';
}

// Navbar Bootstrapa; rozwijanie menu na telefonie obsługuje stan Reacta
export default function AppNavbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <nav className="navbar navbar-expand-md navbar-dark app-navbar">
      <div className="container">
        <Link className="navbar-brand fw-semibold" href="/" onClick={close}>
          Helpdesk IT
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          aria-controls="main-nav"
          aria-expanded={open}
          aria-label={open ? 'Ukryj menu' : 'Pokaż menu'}
          onClick={() => setOpen((value) => !value)}
        >
          <span className="navbar-toggler-icon" />
        </button>
        <div id="main-nav" className={`collapse navbar-collapse${open ? ' show' : ''}`}>
          <ul className="navbar-nav me-auto">
            {LINKS.map((link) => {
              const active = isActive(pathname, link.href);
              return (
                <li className="nav-item" key={link.href}>
                  <Link
                    href={link.href}
                    className={`nav-link${active ? ' active' : ''}`}
                    aria-current={active ? 'page' : undefined}
                    onClick={close}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link href="/zgloszenia/nowe" className="btn btn-light btn-sm my-2 my-md-0" onClick={close}>
            Nowe zgłoszenie
          </Link>
        </div>
      </div>
    </nav>
  );
}
