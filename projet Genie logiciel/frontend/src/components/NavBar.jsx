import React from 'react';
import './NavBar.css';

const NavBar = () => {
  return (
    <header className="site-header">
      <nav className="navbar" aria-label="Navigation principale">
        <a className="navbar-brand" href="/" aria-label="Accueil">
          <span className="navbar-brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <path d="M16 3.5 27 9.75v12.5L16 28.5 5 22.25V9.75L16 3.5Z" />
              <path d="m10.5 20 5.5-11 5.5 11M12.8 16h6.4" />
            </svg>
          </span>
          <span className="navbar-brand-name">DevTec<span>.</span></span>
        </a>

        <div className="navbar-menu">
          <div className="navbar-content">
            <div className="navbar-links">
              <a className="navbar-link navbar-link-active" href="#accueil">
                Accueil
              </a>
              <a className="navbar-link" href="#services">
                Services
              </a>
              <a className="navbar-link" href="#offres">
                offres de stages
              </a>
              <a className="navbar-link" href="#contact">
                Contact
              </a>
            </div>

            <div className="navbar-actions">
              <a className="navbar-signup" href="/connexion">
                Connexion
              </a>
            </div>
          </div>

          <button type="button" className="navbar-menu-toggle" aria-label="Ouvrir le menu">
            <span />
            <span />
            <span />
          </button>
        </div>
      </nav>
    </header>
  );
};

export default NavBar;
