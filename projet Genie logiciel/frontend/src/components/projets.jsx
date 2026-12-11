
import React from 'react';
import {
  ArrowRight,
  BriefcaseBusiness,
  GraduationCap,
  BookOpenCheck
} from 'lucide-react';

import { Link } from 'react-router-dom';
import './projets.css';

function Projets() {
  return (
    <main className="projets-page" id="offres">
      <section
        className="projets-heading"
        aria-labelledby="projets-title"
      >
        <span className="projets-label">ESPACE STAGIAIRE</span>
        <h1 id="projets-title">
          Découvrez les opportunités de stage chez DevTec
        </h1>
        <p>
          Vous recherchez un stage ?
          Accédez à votre espace stagiaire pour consulter
          les projets proposés par les mentors de DevTec.
        </p>
      </section>

      <section
        className="projets-catalogue"
        aria-label="Accès aux projets de stage"
      >
        <div className="projets-grid">
          <article className="projet-card">
            <aside className="projet-card-visual" aria-hidden="true">
              <div className="projet-card-orbit projet-card-orbit-one"></div>
              <div className="projet-card-orbit projet-card-orbit-two"></div>
              <div className="projet-icon">
                <BriefcaseBusiness size={30} />
              </div>
              <div className="projet-visual-copy">
                <span>DEVTEC</span>
                <strong>Construisez votre avenir</strong>
              </div>
            </aside>

            <div className="projet-card-content">
              <div className="projet-card-top">
                <span className="projet-status">
                  <span aria-hidden="true"></span>
                  Offres disponibles
                </span>
              </div>

              <div className="projet-title">
                <h2>Consultez nos projets de stage</h2>
              </div>

              <p className="projet-description">
                Découvrez les projets proposés par les mentors,
                les compétences recherchées et les niveaux
                d'études requis.
              </p>

              <div className="projet-details">
                <div className="projet-detail-row">
                  <span>
                    <GraduationCap size={17} aria-hidden="true" />
                    Projets
                  </span>
                  <strong>Offres de stage DevTec</strong>
                </div>

                <div className="projet-detail-row">
                  <span>
                    <BookOpenCheck size={17} aria-hidden="true" />
                    Candidature
                  </span>
                  <strong>Consultez et postulez</strong>
                </div>
              </div>

              <Link
                className="projet-apply-button"
                to="/Candidat"
              >
                Accéder à l'espace stagiaire
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}

export default Projets;
