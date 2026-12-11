import React from 'react';
import './Menu.css';

const Menu = () => {
  return (
    <main className="menu-page" id="accueil">
      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow">DevTec • Stage & carrière</span>
          <h1>
            Trouvez votre prochain <span>stage</span><br />
            avec l'équipe qui fait avancer les talents.
          </h1>

          <p>
            Découvrez des opportunités inspirantes, postulez en quelques clics et
            suivez votre parcours professionnel avec une plateforme pensée pour les
            étudiants et les entreprises.
          </p>

          <div className="hero-actions">
            <a href="#offres" className="primary-btn">Voir les offres</a>
          </div>
        </div>

        <div className="hero-visual" aria-label="Illustration du parcours étudiant">
          <div className="visual-card">
            <div className="card-topbar">
              <span className="dot red" />
              <span className="dot amber" />
              <span className="dot green" />
            </div>

            <div className="card-body">
              <div className="card-header">
                <div>
                  <small>Progression</small>
                  <h3>Votre candidature</h3>
                </div>
                <span className="status-badge">En cours</span>
              </div>

              <div className="progress-wrap">
                <div className="progress-bar">
                  <span style={{ width: '72%' }} />
                </div>
                <span className="progress-value">72%</span>
              </div>

              <div className="mini-panels">
                <div>
                  <small>Offres</small>
                  <strong>18</strong>
                </div>
                <div>
                  <small>Matchs</small>
                  <strong>6</strong>
                </div>
                <div>
                  <small>Entretiens</small>
                  <strong>3</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Menu;