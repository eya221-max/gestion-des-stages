
import React, { useEffect, useState } from 'react';
import axios from 'axios';

import {
  BookOpen,
  BriefcaseBusiness,
  CalendarDays,
  ChevronRight,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  UsersRound,
  FolderKanban,
  Target
} from 'lucide-react';

import {
  NavLink,
  Outlet,
  useLocation,
  useNavigate
} from 'react-router-dom';

import './mentorLayout.css';

function MentorLayout() {

  const { pathname } = useLocation();
  const navigate = useNavigate();

  const [mentor, setMentor] = useState(null);
  const [projets, setProjets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState('');

  const isMentorHome = pathname === '/mentor';

  const breadcrumb =
    pathname === '/mentor/projets'
      ? 'Gestion des projets'
      : pathname === '/mentor/stagiaires'
        ? 'Mes stagiaires'
        : pathname === '/mentor/formulaireProjet'
          ? 'Proposer un projet'
          : 'Tableau de bord';

  // Récupérer les informations du mentor connecté
  useEffect(() => {

    const auth = sessionStorage.getItem('auth');

    if (!auth) {
      setErreur('Veuillez vous connecter.');
      setLoading(false);
      return;
    }

    const loginConnecte = atob(auth).split(':')[0];

    Promise.all([
      axios.get('http://localhost:8080/api/mentors', {
        headers: {
          Authorization: `Basic ${auth}`
        }
      }),

      axios.get('http://localhost:8080/api/projets')
    ])
      .then(([resMentors, resProjets]) => {

        const mentorConnecte = resMentors.data.find(
          m => m.compte?.login === loginConnecte
        );

        if (!mentorConnecte) {
          setErreur('Aucun profil mentor associé à ce compte.');
          return;
        }

        setMentor(mentorConnecte);

        const mesProjets = resProjets.data.filter(
          p => p.mentor?.id === mentorConnecte.id
        );

        setProjets(mesProjets);
      })
      .catch(error => {
        console.error('Erreur dashboard mentor :', error);
        setErreur('Impossible de charger les données du mentor.');
      })
      .finally(() => {
        setLoading(false);
      });

  }, [pathname]);

  // Toutes les tâches des projets du mentor
  const taches = projets.flatMap(
    projet => projet.taches || []
  );

  // Nombre de compétences requises
  const nombreCompetences = projets.reduce(
    (total, projet) =>
      total + (projet.competences?.length || 0),
    0
  );

  // Déconnexion
  const handleLogout = () => {
    sessionStorage.removeItem('auth');
    sessionStorage.removeItem('login');
    sessionStorage.removeItem('role');

    navigate('/connexion', { replace: true });
  };

  // Initiales du mentor
  const initiales = mentor?.nom
    ?.split(' ')
    .filter(Boolean)
    .map(mot => mot.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'M';

  return (
    <div className="mentor-dashboard">

      {/* SIDEBAR */}
      <aside className="mentor-sidebar">

        <NavLink
          to="/mentor"
          className="mentor-brand"
          aria-label="DevTec, espace mentor"
        >
          <span className="mentor-brand-mark">
            <BookOpen size={21} strokeWidth={2.2} />
          </span>

          <span className="mentor-brand-copy">
            <strong>
              Dev<span>Tec</span>
            </strong>
            <small>ESPACE MENTOR</small>
          </span>
        </NavLink>

        <p className="mentor-nav-label">
          MENU PRINCIPAL
        </p>

        <nav
          className="mentor-navigation"
          aria-label="Navigation mentor"
        >

          <NavLink
            to="/mentor"
            end
            className="mentor-nav-item"
          >
            <LayoutDashboard size={20} />
            <span>Tableau de bord</span>
          </NavLink>

          <NavLink
            to="/mentor/stagiaires"
            className="mentor-nav-item"
          >
            <UsersRound size={20} />
            <span>Mes stagiaires</span>
          </NavLink>

          <NavLink
            to="/mentor/projets"
            className="mentor-nav-item"
          >
            <BriefcaseBusiness size={20} />
            <span>Gestion des projets</span>
          </NavLink>

          <NavLink
            to="/mentor/formulaireProjet"
            className="mentor-nav-item"
          >
            <ClipboardCheck size={20} />
            <span>Proposer un projet</span>
          </NavLink>

        </nav>

        {/* PROFIL DU MENTOR */}
        <div className="mentor-sidebar-bottom">

          <div className="mentor-user-card">

            <div className="mentor-avatar">
              {initiales}
            </div>

            <div className="mentor-user-copy">
              <strong>
                {mentor?.nom || 'Mentor'}
              </strong>

              <span>
                {mentor?.specialite || 'Mentor technique'}
              </span>
            </div>

            <button
              className="mentor-logout"
              type="button"
              aria-label="Se déconnecter"
              onClick={handleLogout}
            >
              <LogOut size={17} />
            </button>

          </div>
        </div>

      </aside>

      {/* CONTENU PRINCIPAL */}
      <main className="mentor-main">

        <header className="mentor-topbar">

          <div className="mentor-breadcrumb">
            <span>Mentor</span>
            <ChevronRight size={14} />
            <strong>{breadcrumb}</strong>
          </div>

        </header>

        <div className="mentor-page">

          {isMentorHome ? (
            <>

              {/* BIENVENUE */}
              <section className="mentor-welcome">

                <div>
                  <p>ESPACE D’ENCADREMENT</p>

                  <h1>
                    Bonjour{mentor?.nom ? `, ${mentor.nom}` : ''}
                  </h1>

                  <span>
                    Retrouvez vos projets de stage,
                    leurs tâches et leurs compétences.
                  </span>
                </div>

                <NavLink
                  className="mentor-primary-action"
                  to="/mentor/projets"
                >
                  <FolderKanban size={18} />
                  Voir mes projets
                </NavLink>

              </section>

              {loading && (
                <p>Chargement des données...</p>
              )}

              {erreur && (
                <p role="alert">{erreur}</p>
              )}

              {!loading && !erreur && (
                <>

                  {/* STATISTIQUES RÉELLES */}
                  <section
                    className="mentor-metrics"
                    aria-label="Résumé d'encadrement"
                  >

                    <article>
                      <span className="mentor-metric-icon green">
                        <BriefcaseBusiness size={21} />
                      </span>

                      <div>
                        <p>Mes projets</p>
                        <strong>{projets.length}</strong>
                      </div>
                    </article>

                    <article>
                      <span className="mentor-metric-icon blue">
                        <ClipboardCheck size={21} />
                      </span>

                      <div>
                        <p>Tâches définies</p>
                        <strong>{taches.length}</strong>
                      </div>
                    </article>

                    <article>
                      <span className="mentor-metric-icon amber">
                        <Target size={21} />
                      </span>

                      <div>
                        <p>Compétences requises</p>
                        <strong>{nombreCompetences}</strong>
                      </div>
                    </article>

                  </section>

                  {/* PROJETS ET TÂCHES */}
                  <div className="mentor-content-grid">

                    {/* MES PROJETS */}
                    <section className="mentor-card mentor-interns-card">

                      <div className="mentor-card-heading">
                        <div>
                          <h2>Mes projets de stage</h2>
                          <p>
                            Les projets que vous encadrez
                          </p>
                        </div>

                        <NavLink to="/mentor/projets">
                          Tout voir
                        </NavLink>
                      </div>

                      <div className="mentor-intern-list">

                        {projets.length === 0 ? (
                          <p>
                            Pour le moment, vous n'avez
                            aucun projet encadré.
                          </p>
                        ) : (

                          projets.slice(0, 3).map(projet => (

                            <article
                              className="mentor-intern-row"
                              key={projet.id}
                            >

                              <div className="mentor-intern-avatar sage">
                                <FolderKanban size={20} />
                              </div>

                              <div className="mentor-intern-info">
                                <strong>
                                  {projet.titre}
                                </strong>

                                <span>
                                  Du {projet.dateDebut || '—'}
                                  {' '}au{' '}
                                  {projet.dateFin || '—'}
                                </span>
                              </div>

                            </article>

                          ))

                        )}

                      </div>

                    </section>

                    {/* TÂCHES DES PROJETS */}
                    <section className="mentor-card mentor-planning-card mentor-review-card">

                      <div className="mentor-card-heading">

                        <div>
                          <h2>Tâches des projets</h2>
                          <p>
                            Les tâches prévues pour vos projets
                          </p>
                        </div>

                        <span className="mentor-review-count">
                          <strong>
                            {String(taches.length).padStart(2, '0')}
                          </strong>
                          <small>TÂCHES</small>
                        </span>

                      </div>

                      <div className="mentor-review-list">

                        {taches.length === 0 ? (
                          <p>
                            Aucune tâche définie pour le moment.
                          </p>
                        ) : (

                          taches.slice(0, 3).map(tache => (

                            <article
                              className="mentor-review-row"
                              key={tache.id}
                            >

                              <span className="mentor-review-avatar blue">
                                <ClipboardCheck size={18} />
                              </span>

                              <div className="mentor-review-info">
                                <strong>
                                  {tache.libelle}
                                </strong>
                              </div>

                            </article>

                          ))

                        )}

                      </div>

                      <div className="mentor-review-footer">

                        <span>
                          <ClipboardCheck size={14} />
                          {' '}
                          {taches.length} tâche(s) définie(s)
                        </span>

                        <NavLink
                          className="mentor-review-link"
                          to="/mentor/projets"
                        >
                          Tout voir
                          <ChevronRight size={14} />
                        </NavLink>

                      </div>

                    </section>

                  </div>

                  {/* ACCÈS RAPIDE */}
                  <section className="mentor-card mentor-activity-card">

                    <div className="mentor-card-heading">

                      <div>
                        <h2>Accès rapide</h2>
                        <p>
                          Accédez aux fonctionnalités
                          de votre espace mentor.
                        </p>
                      </div>

                    </div>

                    <div className="mentor-activity-list">

                      <div>
                        <span className="mentor-activity-dot green" />

                        <p>
                          <NavLink to="/mentor/projets">
                            <strong>
                              Consulter mes projets
                            </strong>
                          </NavLink>
                        </p>
                      </div>

                      <div>
                        <span className="mentor-activity-dot blue" />

                        <p>
                          <NavLink to="/mentor/formulaireProjet">
                            <strong>
                              Proposer un nouveau projet
                            </strong>
                          </NavLink>
                        </p>
                      </div>

                      <div>
                        <span className="mentor-activity-dot amber" />

                        <p>
                          <NavLink to="/mentor/stagiaires">
                            <strong>
                              Consulter mes stagiaires
                            </strong>
                          </NavLink>
                        </p>
                      </div>

                    </div>

                  </section>

                </>
              )}

            </>
          ) : (
            <Outlet />
          )}

        </div>

      </main>

    </div>
  );
}

export default MentorLayout;
