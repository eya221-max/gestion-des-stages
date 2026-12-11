
import React, { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import {
  ArrowDownUp,
  ArrowRight,
  ChevronDown,
  Clock3,
  Search,
  SlidersHorizontal,
  Sparkles,
  UsersRound,
  Mail,
  CalendarDays,
  BriefcaseBusiness,
  CheckCircle2,
  GraduationCap,
  CalendarCheck,
  CalendarClock,
} from 'lucide-react'

import './mentorStagiaires.css'

const API_URL = 'http://localhost:8080/api'

// Formater les dates
function formatDate(date) {
  if (!date) return 'Non renseignée'

  const dateValue = String(date).substring(0, 10)
  const parsedDate = new Date(`${dateValue}T00:00:00`)

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Non renseignée'
  }

  return parsedDate.toLocaleDateString('fr-FR')
}

// Déterminer automatiquement le statut du stage
function getStageStatus(dateDebut, dateFin) {
  if (!dateDebut || !dateFin) {
    return {
      status: 'unknown',
      statusLabel: 'Dates non renseignées',
    }
  }

  const today = new Date()

  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-')

  const debut = String(dateDebut).substring(0, 10)
  const fin = String(dateFin).substring(0, 10)

  if (todayString < debut) {
    return {
      status: 'upcoming',
      statusLabel: 'À venir',
    }
  }

  if (todayString > fin) {
    return {
      status: 'completed',
      statusLabel: 'Terminé',
    }
  }

  return {
    status: 'active',
    statusLabel: 'En cours',
  }
}

// Générer les initiales
function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part.charAt(0).toUpperCase())
    .join('')
}

// Récupérer le nom d'une compétence
function getCompetenceName(competence) {
  if (typeof competence === 'string') {
    return competence
  }

  return (
    competence?.libelle ||
    competence?.nom ||
    competence?.name ||
    competence?.titre ||
    'Compétence'
  )
}

function MentorStagiaires() {

  const [interns, setInterns] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [sortOrder, setSortOrder] = useState('name')
  const [expandedIntern, setExpandedIntern] = useState(null)

  // Charger les stagiaires acceptés du Mentor connecté
  const chargerStagiaires = async () => {

    try {
      setLoading(true)
      setError('')

      const auth = sessionStorage.getItem('auth')

      if (!auth) {
        throw new Error(
          'Authentification introuvable. Veuillez vous reconnecter.'
        )
      }

      const response = await axios.get(
        `${API_URL}/candidatures/mes-stagiaires`,
        {
          headers: {
            Authorization: `Basic ${auth}`
          }
        }
      )

      console.log('Stagiaires reçus du backend :', response.data)

      const candidatures = Array.isArray(response.data)
        ? response.data
        : []

      const stagiairesAcceptes = candidatures
        .filter(candidature =>
          candidature.statut === 'ACCEPTEE'
        )
        .map((candidature, index) => {

          const nom =
            candidature.nomCandidat || 'Nom non renseigné'

          const competences = Array.isArray(candidature.competences)
            ? candidature.competences.map(getCompetenceName)
            : []

          const projet = candidature.projetStage || {}

          const dateDebut = projet.dateDebut || null
          const dateFin = projet.dateFin || null

          const stageStatus = getStageStatus(
            dateDebut,
            dateFin
          )

          return {
            id: candidature.id,
            name: nom,
            initials: getInitials(nom),
            color: ['sage', 'lilac', 'peach'][index % 3],
            email: candidature.email || 'Non renseigné',
            project: projet.titre || 'Projet non renseigné',
            dateDebut,
            dateFin,
            skills: competences,
            status: stageStatus.status,
            statusLabel: stageStatus.statusLabel,
            candidatureStatus: 'Acceptée',
          }
        })

      setInterns(stagiairesAcceptes)

      console.log(
        'Stagiaires acceptés :',
        stagiairesAcceptes
      )

    } catch (err) {

      console.error('Erreur chargement stagiaires :', err)

      if (err.response?.status === 401) {
        setError(
          'Authentification invalide ou session expirée. Veuillez vous reconnecter.'
        )
      } else if (err.response?.status === 403) {
        setError(
          'Accès refusé. Vérifiez que votre compte possède le rôle MENTOR.'
        )
      } else {
        setError(
          err.response?.data?.message ||
          err.message ||
          'Impossible de charger les stagiaires.'
        )
      }

    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    chargerStagiaires()
  }, [])

  // Recherche et tri
  const visibleInterns = useMemo(() => {

    const query = search.trim().toLocaleLowerCase('fr')

    return interns

      .filter(intern => {

        return (
          !query ||
          intern.name.toLocaleLowerCase('fr').includes(query) ||
          intern.email.toLocaleLowerCase('fr').includes(query) ||
          intern.project.toLocaleLowerCase('fr').includes(query) ||
          intern.skills.some(skill =>
            skill.toLocaleLowerCase('fr').includes(query)
          )
        )
      })

      .sort((first, second) => {

        if (sortOrder === 'name') {
          return first.name.localeCompare(second.name, 'fr')
        }

        if (sortOrder === 'project') {
          return first.project.localeCompare(second.project, 'fr')
        }

        return (first.dateDebut || '').localeCompare(
          second.dateDebut || ''
        )
      })

  }, [interns, search, sortOrder])

  // Statistiques
  const totalInterns = interns.length

  const totalProjects = new Set(
    interns.map(intern => intern.project)
  ).size

  const totalUpcoming = interns.filter(
    intern => intern.status === 'upcoming'
  ).length

  const totalActive = interns.filter(
    intern => intern.status === 'active'
  ).length

  const totalCompleted = interns.filter(
    intern => intern.status === 'completed'
  ).length

  return (

    <div className="mentor-trainees">

      {/* En-tête */}
      <section className="mentor-trainees-hero">

        <div>

          <span className="mentor-trainees-eyebrow">
            <UsersRound size={15} />
            ESPACE D'ENCADREMENT
          </span>

          <h1>Mes stagiaires</h1>

          <p>
            Gérez et suivez les stagiaires que vous encadrez.
          </p>

        </div>

        <div className="mentor-trainees-hero-note">

          <span>
            <Sparkles size={16} />
          </span>

          <div>
            <strong>Votre équipe en un seul endroit</strong>

            <small>
              Consultez les profils et l'avancement de vos stagiaires.
            </small>
          </div>

        </div>

        <div
          className="mentor-trainees-decor"
          aria-hidden="true"
        >
          <span />
          <i />
          <b />
        </div>

      </section>

      {/* Statistiques */}
      <section
        className="mentor-trainees-summary"
        aria-label="Résumé des stagiaires"
      >

        <article className="mentor-trainees-summary-card">

          <span className="mentor-trainees-summary-icon green">
            <UsersRound size={19} />
          </span>

          <div>
            <span>Total stagiaires</span>

            <strong>
              {totalInterns.toString().padStart(2, '0')}
            </strong>
          </div>

          <small>stagiaires acceptés</small>

        </article>

        <article className="mentor-trainees-summary-card">

          <span className="mentor-trainees-summary-icon blue">
            <BriefcaseBusiness size={19} />
          </span>

          <div>
            <span>Projets encadrés</span>

            <strong>
              {totalProjects.toString().padStart(2, '0')}
            </strong>
          </div>

          <small>projets concernés</small>

        </article>

        <article className="mentor-trainees-summary-card">

          <span className="mentor-trainees-summary-icon amber">
            <CalendarClock size={19} />
          </span>

          <div>
            <span>À venir</span>

            <strong>
              {totalUpcoming.toString().padStart(2, '0')}
            </strong>
          </div>

          <small>stages non commencés</small>

        </article>

        <article className="mentor-trainees-summary-card">

          <span className="mentor-trainees-summary-icon blue">
            <CalendarCheck size={19} />
          </span>

          <div>
            <span>En cours</span>

            <strong>
              {totalActive.toString().padStart(2, '0')}
            </strong>
          </div>

          <small>stages actifs</small>

        </article>

        <article className="mentor-trainees-summary-card">

          <span className="mentor-trainees-summary-icon green">
            <CheckCircle2 size={19} />
          </span>

          <div>
            <span>Terminés</span>

            <strong>
              {totalCompleted.toString().padStart(2, '0')}
            </strong>
          </div>

          <small>stages achevés</small>

        </article>

      </section>

      {/* Liste des stagiaires */}
      <section className="mentor-trainees-list-section">

        <div className="mentor-trainees-section-heading">

          <div>
            <h2>Mon équipe</h2>

            <p>
              Retrouvez les stagiaires affectés à vos projets.
            </p>
          </div>

          <span className="mentor-trainees-section-total">
            <UsersRound size={15} />

            {visibleInterns.length} profil
            {visibleInterns.length > 1 ? 's' : ''}
          </span>

        </div>

        {/* Barre de recherche et tri */}
        <div className="mentor-trainees-toolbar">

          <label className="mentor-trainees-search">

            <Search size={17} />

            <span className="mentor-trainees-visually-hidden">
              Rechercher un stagiaire
            </span>

            <input
              type="search"
              placeholder="Rechercher par nom, email ou projet..."
              value={search}
              onChange={event => setSearch(event.target.value)}
            />

            <SlidersHorizontal size={16} />

          </label>

          <label className="mentor-trainees-sort">

            <ArrowDownUp size={15} />

            <span className="mentor-trainees-visually-hidden">
              Trier les stagiaires
            </span>

            <select
              value={sortOrder}
              onChange={event => setSortOrder(event.target.value)}
            >
              <option value="name">Trier par nom</option>
              <option value="project">Trier par projet</option>
              <option value="date">Trier par date</option>
            </select>

            <ChevronDown size={14} />

          </label>

        </div>

        {/* Chargement */}
        {loading && (

          <div className="mentor-trainees-empty">

            <span>
              <Clock3 size={21} />
            </span>

            <h3>Chargement des stagiaires...</h3>

            <p>
              Récupération des données depuis le serveur.
            </p>

          </div>

        )}

        {/* Erreur */}
        {!loading && error && (

          <div className="mentor-trainees-empty">

            <span>
              <Search size={21} />
            </span>

            <h3>Impossible de charger les stagiaires</h3>

            <p>{error}</p>

            <button
              type="button"
              onClick={chargerStagiaires}
            >
              Réessayer
            </button>

          </div>

        )}

        {/* Cartes des stagiaires */}
        {!loading && !error && visibleInterns.length > 0 && (

          <div
            className="mentor-trainees-grid"
            aria-live="polite"
          >

            {visibleInterns.map((intern, index) => {

              const expanded = expandedIntern === intern.id

              return (

                <article
                  className={`mentor-trainee-card ${
                    expanded ? 'expanded' : ''
                  }`}
                  key={intern.id}
                >

                  {/* Identité et statut */}
                  <div className="mentor-trainee-card-top">

                    <span
                      className={`mentor-trainee-avatar ${intern.color}`}
                    >
                      {intern.initials}
                    </span>

                    <span
                      className={`mentor-trainee-status ${intern.status}`}
                    >
                      <i />
                      {intern.statusLabel}
                    </span>

                  </div>

                  {/* Informations personnelles */}
                  <div className="mentor-trainee-identity">

                    <div>
                      <h3>{intern.name}</h3>

                      <span>
                        <Mail size={13} />
                        {intern.email}
                      </span>
                    </div>

                    <span className="mentor-trainee-card-index">
                      {String(index + 1).padStart(2, '0')}
                    </span>

                  </div>

                  {/* Projet */}
                  <div className="mentor-trainee-project">

                    <span>
                      <BriefcaseBusiness size={13} />
                      PROJET ENCADRÉ
                    </span>

                    <strong>{intern.project}</strong>

                  </div>

                  {/* Dates */}
                  <div className="mentor-trainee-progress">

                    <div>
                      <span>Date de début</span>

                      <strong>
                        {formatDate(intern.dateDebut)}
                      </strong>
                    </div>

                    <div>
                      <span>Date de fin</span>

                      <strong>
                        {formatDate(intern.dateFin)}
                      </strong>
                    </div>

                  </div>

                  {/* Footer */}
                  <div className="mentor-trainee-card-footer">

                    <span>
                      <CheckCircle2 size={14} />
                      Candidature acceptée
                    </span>

                    <button
                      type="button"
                      aria-expanded={expanded}
                      onClick={() =>
                        setExpandedIntern(
                          expanded ? null : intern.id
                        )
                      }
                    >
                      {expanded ? 'Masquer' : 'Voir le profil'}

                      <ArrowRight size={15} />
                    </button>

                  </div>

                  {/* Détails */}
                  {expanded && (

                    <div className="mentor-trainee-details">

                      <div className="mentor-trainee-next-step">

                        <span>INFORMATIONS DU STAGIAIRE</span>

                        <strong>
                          <Mail
                            size={15}
                            style={{
                              display: 'inline',
                              marginRight: '6px'
                            }}
                          />

                          {intern.email}
                        </strong>

                      </div>

                      <div className="mentor-trainee-skills">

                        <span>COMPÉTENCES</span>

                        <div>

                          {intern.skills.length > 0 ? (

                            intern.skills.map((skill, i) => (

                              <i key={`${skill}-${i}`}>
                                {skill}
                              </i>

                            ))

                          ) : (

                            <small>
                              Aucune compétence renseignée.
                            </small>

                          )}

                        </div>

                      </div>

                      <div className="mentor-trainee-next-step">

                        <span>STATUT DU STAGE</span>

                        <strong>
                          <GraduationCap
                            size={16}
                            style={{
                              display: 'inline',
                              marginRight: '6px'
                            }}
                          />

                          {intern.statusLabel}
                        </strong>

                      </div>

                      <div className="mentor-trainee-next-step">

                        <span>STATUT DE LA CANDIDATURE</span>

                        <strong>
                          <CheckCircle2
                            size={15}
                            style={{
                              display: 'inline',
                              marginRight: '6px'
                            }}
                          />

                          {intern.candidatureStatus}
                        </strong>

                      </div>

                    </div>

                  )}

                </article>

              )

            })}

          </div>

        )}

        {/* Aucun stagiaire */}
        {!loading && !error && visibleInterns.length === 0 && (

          <div className="mentor-trainees-empty">

            <span>
              <Search size={21} />
            </span>

            <h3>
              {interns.length === 0
                ? 'Aucun stagiaire accepté'
                : 'Aucun stagiaire trouvé'}
            </h3>

            <p>
              {interns.length === 0
                ? 'Les stagiaires acceptés de vos projets apparaîtront ici.'
                : 'Essayez une autre recherche.'}
            </p>

            <button
              type="button"
              onClick={() => setSearch('')}
            >
              Réinitialiser la recherche
            </button>

          </div>

        )}

      </section>

    </div>
  )
}

export default MentorStagiaires
