import React, { useEffect, useState } from 'react'
import axios from 'axios'
import {
  ArrowRight,
  LogOut,
  BriefcaseBusiness,
  CalendarDays,
  ChevronRight,
  FileCheck2,
  LayoutDashboard,
  UsersRound,
} from 'lucide-react'

import {
  NavLink,
  Outlet,
  useLocation,
  useNavigate
} from 'react-router-dom'

import './dashbord.css'

function Dashboard() {

  const location = useLocation()
  const navigate = useNavigate()

  // Déconnexion
  const handleLogout = () => {
    sessionStorage.removeItem('auth')
    sessionStorage.removeItem('compte')

    navigate('/connexion', { replace: true })
  }

  const [candidatures, setCandidatures] = useState([])

  const recentApplications = [...candidatures]
    .sort((a, b) =>
      new Date(b.dateCandidature) - new Date(a.dateCandidature)
    )
    .slice(0, 3)

  const [projets, setProjets] = useState([])

  const formatDate = (value) => {
    if (!value) return 'Non renseignée'

    const date = new Date(value)

    return Number.isNaN(date.getTime())
      ? value
      : date.toLocaleDateString('fr-FR', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        })
  }

  const getStatusLabel = (status) => ({
    ACCEPTEE: 'Acceptée',
    REFUSEE: 'Refusée',
    EN_ATTENTE: 'En attente',
  })[status] || status || 'En attente'

  useEffect(() => {
    axios.get('http://localhost:8080/api/candidatures', {
      headers: {
        Authorization: `Basic ${sessionStorage.getItem('auth')}`
      }
    })
      .then(res => setCandidatures(res.data))
      .catch(error =>
        console.log('Erreur candidatures :', error.response?.status)
      )
  }, [])

  useEffect(() => {
    axios.get('http://localhost:8080/api/projets')
      .then(res => setProjets(res.data))
      .catch(error =>
        console.log('Erreur projets :', error)
      )
  }, [])

  const isDashboard = location.pathname === '/serviceRH'

  const currentPage = location.pathname
    .split('/')
    .filter(Boolean)
    .pop()

  const pageLabels = {
    candidatures: 'Gestion des candidatures',
    convention: 'Gestion des conventions',
    stages: 'Mentors & Projets',
  }

  const breadcrumbTitle =
    pageLabels[currentPage] || 'Tableau de bord'

  return (

    <div className="rh-dashboard">

      <aside className="rh-sidebar">

        <NavLink
          to="/serviceRH"
          className="rh-brand"
          aria-label="DevTec, espace ressources humaines"
        >
          <span className="rh-brand-mark">
            <BriefcaseBusiness size={20} strokeWidth={2.2} />
          </span>

          <span className="rh-brand-copy">
            <strong>Dev<span>Tec</span></strong>
            <small>ESPACE RH</small>
          </span>
        </NavLink>

        <p className="rh-nav-label">
          ESPACE DE TRAVAIL
        </p>

        <NavLink
          end
          to="/serviceRH"
          className="admin-nav-item"
          aria-label="Tableau de bord"
        >
          <LayoutDashboard size={25} strokeWidth={1.5} />

          <span className="admin-nav-item-text">
            Tableau de bord
          </span>
        </NavLink>

        <NavLink
          to="/serviceRH/candidatures"
          className="admin-nav-item"
          aria-label="Gestion des candidatures"
        >
          <UsersRound size={25} strokeWidth={1.5} />

          <span className="admin-nav-item-text">
            Gestion des candidatures
          </span>
        </NavLink>

        <NavLink
          to="/serviceRH/convention"
          className="admin-nav-item"
          aria-label="Gestion des conventions"
        >
          <BriefcaseBusiness size={25} strokeWidth={1.5} />

          <span className="admin-nav-item-text">
            Gestion des conventions
          </span>
        </NavLink>

        <NavLink
          to="/serviceRH/stages"
          className="admin-nav-item"
          aria-label="Gestion des stages"
        >
          <CalendarDays size={25} strokeWidth={1.5} />

          <span className="admin-nav-item-text">
            Mentors &amp; Projets
          </span>
        </NavLink>

        {/* Déconnexion */}

        <div className="rh-sidebar-bottom">

          <div className="rh-user-card">

            <div
              className="rh-user-avatar"
              aria-hidden="true"
            >
              RH
            </div>

            <div className="rh-user-copy">

              <button
                type="button"
                onClick={handleLogout}
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'inherit',
                  font: 'inherit',
                  padding: 0
                }}
              >
                Se déconnecter
              </button>

            </div>

            <button
              className="rh-icon-button"
              type="button"
              aria-label="Se déconnecter"
              title="Se déconnecter"
              onClick={handleLogout}
            >
              <LogOut size={20} />
            </button>

          </div>

        </div>

      </aside>

      <main className="rh-main">

        <header className="rh-topbar">

          <div className="rh-breadcrumb">

            <span>Ressources humaines</span>

            <ChevronRight size={15} aria-hidden="true" />

            <strong>{breadcrumbTitle}</strong>

          </div>

        </header>

        <div className="rh-page">

          {isDashboard ? (

            <>

              <section className="rh-welcome">

                <div>

                  <h1>Bonjour</h1>

                  <p className="rh-welcome-copy">
                    Voici un aperçu de votre activité sur
                    la plateforme DevTec
                  </p>

                </div>

                <div className="admin-content">

                  <div className="admin-dashboard">

                    <div className="admin-dashboard-metrics">

                      <article className="admin-metric-card">

                        <div
                          className="admin-metric-icon"
                          aria-hidden="true"
                        >
                          <UsersRound
                            size={20}
                            strokeWidth={1.8}
                          />
                        </div>

                        <div>

                          <p>Candidatures reçues</p>

                          <p>{candidatures.length}</p>

                        </div>

                      </article>

                      <article className="admin-metric-card">

                        <div>

                          <p>Stagiaires acceptés</p>

                          <p>
                            {
                              candidatures.filter(
                                c => c.statut === 'ACCEPTEE'
                              ).length
                            }
                          </p>

                        </div>

                      </article>

                      <article className="admin-metric-card">

                        <div
                          className="admin-metric-icon"
                          aria-hidden="true"
                        >
                          <FileCheck2
                            size={20}
                            strokeWidth={1.8}
                          />
                        </div>

                        <div>

                          <p>Projets en cours</p>

                          <p>
                            {
                              projets.filter(p => {

                                const aujourdHui = new Date()
                                  .toISOString()
                                  .slice(0, 10)

                                return p.dateDebut &&
                                  p.dateFin &&
                                  p.dateDebut <= aujourdHui &&
                                  p.dateFin >= aujourdHui

                              }).length
                            }
                          </p>

                        </div>

                      </article>

                    </div>

                  </div>

                </div>

              </section>

              <div className="rh-content-grid">

                <section
                  className="rh-panel rh-applications-panel"
                  aria-labelledby="rh-applications-title"
                >

                  <div className="rh-panel-heading">

                    <div>

                      <div className="rh-panel-title-row">

                        <h2 id="rh-applications-title">
                          Candidatures récentes
                        </h2>

                      </div>

                      <p>
                        Les dernières candidatures reçues
                        sur vos offres.
                      </p>

                    </div>

                    <NavLink
                      className="rh-text-link"
                      to="/serviceRH/candidatures"
                    >
                      Tout voir

                      <ArrowRight
                        size={15}
                        aria-hidden="true"
                      />

                    </NavLink>

                  </div>

                  <div className="rh-table-wrap">

                    <table className="rh-applications-table">

                      <thead>

                        <tr>

                          <th scope="col">Candidat</th>

                          <th scope="col">Projet</th>

                          <th scope="col">Date</th>

                          <th scope="col">Statut</th>

                          <th scope="col">

                            <span className="rh-visually-hidden">
                              Ouvrir
                            </span>

                          </th>

                        </tr>

                      </thead>

                      <tbody>

                        {recentApplications.map(application => (

                          <tr
                            className="rh-application-row"
                            key={application.id}
                          >

                            <td>

                              <div className="rh-candidate-cell">

                                <span className="rh-candidate-avatar">

                                  {application.nomCandidat?.charAt(0)}

                                </span>

                                <strong>

                                  {application.nomCandidat}

                                </strong>

                              </div>

                            </td>

                            <td>

                              <span className="rh-project-name">

                                {application.projetStage?.titre}

                              </span>

                            </td>

                            <td>

                              {formatDate(application.dateCandidature)}

                            </td>

                            <td>

                              <span
                                className={`rh-status-badge ${
                                  application.statut === 'ACCEPTEE'
                                    ? 'accepted'
                                    : application.statut === 'REFUSEE'
                                      ? 'refused'
                                      : 'pending'
                                }`}
                              >

                                <i aria-hidden="true" />

                                {getStatusLabel(application.statut)}

                              </span>

                            </td>

                            <td>

                              <NavLink
                                className="rh-row-open"
                                to="/serviceRH/candidatures"
                                aria-label={`Voir le dossier de ${application.nomCandidat}`}
                              >

                                <ArrowRight size={15} />

                              </NavLink>

                            </td>

                          </tr>

                        ))}

                      </tbody>

                    </table>

                  </div>

                </section>

              </div>

              <section
                className="rh-quick-actions"
                aria-labelledby="rh-quick-actions-title"
              >

                <div className="rh-quick-heading">

                  <div>

                    <h2 id="rh-quick-actions-title">
                      Accès rapide
                    </h2>

                    <p>
                      Les outils essentiels pour votre journée.
                    </p>

                  </div>

                </div>

                <div className="rh-quick-grid">

                  <NavLink
                    className="rh-quick-card"
                    to="/serviceRH/candidatures"
                  >

                    <span className="rh-quick-icon lavender">

                      <FileCheck2 size={18} />

                    </span>

                    <span>

                      <strong>
                        Examiner les candidatures
                      </strong>

                      <small>

                        {
                          candidatures.filter(
                            c => c.statut === 'EN_ATTENTE'
                          ).length
                        } dossiers en attente

                      </small>

                    </span>

                    <ArrowRight
                      size={16}
                      className="rh-quick-arrow"
                      aria-hidden="true"
                    />

                  </NavLink>

                  <NavLink
                    className="rh-quick-card"
                    to="/serviceRH/stages"
                  >

                    <span className="rh-quick-icon sage">

                      <UsersRound size={18} />

                    </span>

                    <span>

                      <strong>Suivre les stagiaires</strong>

                      <small>

                        {
                          projets.filter(p => {

                            const aujourdHui =
                              new Date().toLocaleDateString('en-CA')

                            return p.dateDebut &&
                              p.dateFin &&
                              p.dateDebut <= aujourdHui &&
                              p.dateFin >= aujourdHui

                          }).length
                        } projets en cours

                      </small>

                    </span>

                    <ArrowRight
                      size={16}
                      className="rh-quick-arrow"
                      aria-hidden="true"
                    />

                  </NavLink>

                  <NavLink
                    className="rh-quick-card"
                    to="/serviceRH/convention"
                  >

                    <span className="rh-quick-icon peach">

                      <BriefcaseBusiness size={18} />

                    </span>

                    <span>

                      <strong>Valider les conventions</strong>

                      <small>Consulter les conventions</small>

                    </span>

                    <ArrowRight
                      size={16}
                      className="rh-quick-arrow"
                      aria-hidden="true"
                    />

                  </NavLink>

                </div>

              </section>

            </>

          ) : (

            <Outlet />

          )}

        </div>

      </main>

    </div>

  )
}

export default Dashboard