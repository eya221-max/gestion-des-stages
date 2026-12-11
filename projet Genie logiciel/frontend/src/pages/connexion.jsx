import React, { useState } from "react";
import { ArrowLeft, UserRoundCog } from "lucide-react";
import "./connexion.css";
import axios from 'axios';
import { toast } from 'react-toastify';
import { Link, useNavigate } from 'react-router-dom';

const Connexion = () => {
  const navigate = useNavigate();
  const [login, setLogin] = useState('');
  const [mdp, setMdp] = useState('');

  const handleLogin = async (e) => {
  e.preventDefault();
  try {
   const res = await axios.post(
  'http://localhost:8080/api/comptes/login',
  { login, mdp }
);

sessionStorage.setItem('compte', JSON.stringify(res.data));

console.log(
  'Compte enregistré :',
  sessionStorage.getItem('compte')
);

sessionStorage.setItem('auth', btoa(`${login}:${mdp}`));
    toast.success('Connexion réussie !', {autoClose: 5000});
if (res.data.role === 'ADMINISTRATEUR') {
  navigate('/administrateur');
} else if (res.data.role === 'AGENT_RH') {
  navigate('/serviceRH');
} else if (res.data.role === 'MENTOR') {
  navigate('/mentor');
}
  } 
catch (error) {
    if (error.response?.status === 401) {
      toast.error('Identifiant ou mot de passe incorrect');
    } else {
      toast.error('Erreur de connexion');
    }
  }
};


  return (
    <div>
      <main className="login-page">
        <section className="login-showcase" aria-label="Bienvenue chez DevTec">
          <Link className="login-brand" to="/" aria-label="DevTec, accueil">
            <span className="login-brand-mark" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none">
                <path d="M16 3.5 27 9.75v12.5L16 28.5 5 22.25V9.75L16 3.5Z" />
                <path d="m10.5 20 5.5-11 5.5 11M12.8 16h6.4" />
              </svg>
            </span>
            <span className="login-brand-name">
              DevTec<span>.</span>
            </span>
          </Link>

          <div className="showcase-copy">
            <span className="showcase-eyebrow">
              <span /> Espace professionnel
            </span>
            <h1>
              Donnez vie à vos projets, <span>ensemble.</span>
            </h1>
            <p>
              {" "}
              Retrouvez votre espace de travail et avancez sereinement vers vos
              objectifs.
            </p>
          </div>

          <div className="showcase-decoration showcase-decoration-one" />
          <div className="showcase-decoration showcase-decoration-two" />
          <span className="showcase-caption">
            Construire. Évoluer. Réussir.
          </span>
        </section>

        <section className="login-content">
          <div className="login-card">
            <Link className="login-home-link" to="/">
              <ArrowLeft size={17} strokeWidth={2} aria-hidden="true" />
              <span>Retour à l'accueil</span>
            </Link>

            <div className="login-mobile-brand">
              <span className="login-brand-mark" aria-hidden="true">
                <svg viewBox="0 0 32 32" fill="none">
                  <path d="M16 3.5 27 9.75v12.5L16 28.5 5 22.25V9.75L16 3.5Z" />
                  <path d="m10.5 20 5.5-11 5.5 11M12.8 16h6.4" />
                </svg>
              </span>
              <span className="login-brand-name">
                DevTec<span>.</span>
              </span>
            </div>

            <div className="login-heading">
              <span className="login-kicker">Ravi de vous revoir</span>
              <h2>Connectez-vous</h2>
              <p>Accédez à votre espace personnel en quelques secondes.</p>
            </div>

            <form className="login-form" onSubmit={handleLogin}>
              <label className="login-label" htmlFor="login-role">
                Se connecter en tant que
              </label>
              <div className="login-input-wrap">
                <UserRoundCog className="login-input-icon" aria-hidden="true" />
                <select
                  id="login-role"
                  name="role"
                  className="login-role-select"
                  required>
                  <option value="administrateur">Administrateur</option>
                  <option value="serviceRH">Service RH</option>
                  <option value="mentor">Mentor</option>
                </select>
              </div>

              <label className="login-label" htmlFor="login-email">
                Identifiant
              </label>

              <div className="login-input-wrap">
                <svg
                  className="login-input-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect x="3" y="5" width="18" height="14" rx="3" />
                  <path d="m4 7 8 6 8-6" />
                </svg>

                
<input
  id="login-email"
  name="login"
  type="text"
  placeholder="Saisissez votre identifiant"
  autoComplete="username"
  value={login}
  onChange={(e) => setLogin(e.target.value)}
  required
/>

              </div>

              <div className="login-password-heading">
                <label className="login-label" htmlFor="login-password">
                  Mot de passe
                </label>
                <a href="#mot-de-passe-oublie">Mot de passe oublié ?</a>
              </div>
              <div className="login-input-wrap">
                <svg
                  className="login-input-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect x="4" y="10" width="16" height="11" rx="3" />
                  <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2" />
                </svg>
                
<input
  id="login-password"
  name="password"
  type="password"
  placeholder="Saisissez votre mot de passe"
  autoComplete="current-password"
  value={mdp}
  onChange={(e) => setMdp(e.target.value)}
  required
/>

                <button className="password-toggle" type="button"></button>
              </div>

              <button className="login-submit" type="submit" onClick={handleLogin}>
                Se connecter
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M4 10h12m-5-5 5 5-5 5" />
                </svg>
              </button>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Connexion;
