import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, BriefcaseBusiness, LockKeyhole, Mail, UserRound, UserRoundCog } from 'lucide-react';
import './connexion.css';
import './inscription.css';

const Inscription = () => {
  const location = useLocation();
  const selectedProject = location.state?.selectedProject;

  return (
    <main className="login-page">
      <section className="login-showcase" aria-label="Rejoignez DevTec">
        <Link className="login-brand" to="/" aria-label="DevTec, accueil">
          <span className="login-brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <path d="M16 3.5 27 9.75v12.5L16 28.5 5 22.25V9.75L16 3.5Z" />
              <path d="m10.5 20 5.5-11 5.5 11M12.8 16h6.4" />
            </svg>
          </span>
          <span className="login-brand-name">DevTec<span>.</span></span>
        </Link>

        <div className="showcase-copy">
          <span className="showcase-eyebrow"><span /> Rejoignez notre communauté</span>
          <h1>Votre avenir professionnel <span>commence ici.</span></h1>
          <p>Créez votre espace et profitez d’un accompagnement pensé pour faire avancer vos projets.</p>
        </div>

        <div className="register-benefit">
          <span className="register-benefit-icon" aria-hidden="true">
            <BriefcaseBusiness size={20} />
          </span>
          <div>
            <strong>Un espace fait pour vous</strong>
            <span>Stages, suivi et accompagnement réunis au même endroit.</span>
          </div>
        </div>

        <div className="showcase-decoration showcase-decoration-one" />
        <div className="showcase-decoration showcase-decoration-two" />
        <span className="showcase-caption">Construire. Évoluer. Réussir.</span>
      </section>

      <section className="login-content register-content">
        <div className="login-card register-card">
          <div className="login-mobile-brand">
            <span className="login-brand-mark" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none">
                <path d="M16 3.5 27 9.75v12.5L16 28.5 5 22.25V9.75L16 3.5Z" />
                <path d="m10.5 20 5.5-11 5.5 11M12.8 16h6.4" />
              </svg>
            </span>
            <span className="login-brand-name">DevTec<span>.</span></span>
          </div>

          <div className="login-heading register-heading">
            <span className="login-kicker">Créez votre compte</span>
            <h2>Bienvenue chez DevTec</h2>
            <p>Quelques informations suffisent pour commencer.</p>
          </div>

          <form className="login-form register-form">
            {selectedProject && (
              <div className="selected-project-banner" role="status">
                <BriefcaseBusiness size={17} aria-hidden="true" />
                <span>Projet choisi : <strong>{selectedProject}</strong></span>
              </div>
            )}
            {selectedProject && (
              <input type="hidden" name="selectedProject" value={selectedProject} />
            )}
            <label className="login-label" htmlFor="register-name">Nom complet</label>
            <div className="login-input-wrap">
              <UserRound className="login-input-icon" aria-hidden="true" />
              <input
                id="register-name"
                name="name"
                type="text"
                placeholder="Votre nom et prénom"
                autoComplete="name"
                required
              />
            </div>

            <label className="login-label" htmlFor="register-role">Vous êtes</label>
            <div className="login-input-wrap">
              <UserRoundCog className="login-input-icon" aria-hidden="true" />
              <select id="register-role" name="role" className="login-role-select" defaultValue="" required>
                <option value="" disabled>Choisissez votre rôle</option>
                <option value="administrateur">Administrateur</option>
                <option value="serviceRH">Service RH</option>
                <option value="stagiaire">Stagiaire</option>
                <option value="mentor">Mentor</option>
              </select>
            </div>

            <label className="login-label" htmlFor="register-email">Adresse e-mail</label>
            <div className="login-input-wrap">
              <Mail className="login-input-icon" aria-hidden="true" />
              <input
                id="register-email"
                name="email"
                type="email"
                placeholder="vous@exemple.com"
                autoComplete="email"
                required
              />
            </div>

            <label className="login-label" htmlFor="register-password">Mot de passe</label>
            <div className="login-input-wrap">
              <LockKeyhole className="login-input-icon" aria-hidden="true" />
              <input
                id="register-password"
                name="password"
                type="password"
                placeholder="8 caractères minimum"
                autoComplete="new-password"
                minLength={8}
                required
              />
            </div>

            <button className="login-submit" type="submit">
              Créer mon compte
              <ArrowRight aria-hidden="true" size={18} />
            </button>
          </form>

          <p className="login-signup register-signin">
            Vous avez déjà un compte ? <Link to="/connexion">Se connecter</Link>
          </p>
        </div>
      </section>
    </main>
  );
};

export default Inscription;
