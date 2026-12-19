import { useRef, useState } from 'react';
import { navItems, profile } from '../data/portfolio';

/** On phones the links move into a full-screen menu. */
export const Header = () => {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);

  return (
    <header
      className="wrap site-header"
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return;
        close();
        button.current?.focus();
      }}
      onBlur={(event) => {
        // Tabbing past the last link returns to the page
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close();
      }}
    >
      <a href="#top" onClick={close}>
        {profile.name}
      </a>
      <button
        ref={button}
        type="button"
        className="menu-button"
        aria-expanded={open}
        aria-controls="menu"
        aria-label="Menu"
        onClick={() => setOpen(!open)}
      >
        <span />
        <span />
      </button>
      <nav id="menu" aria-label="Main">
        {navItems.map(({ href, label }) => (
          <a key={href} href={href} onClick={close}>
            {label}
          </a>
        ))}
      </nav>
    </header>
  );
};
