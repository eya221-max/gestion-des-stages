
import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';

import {
  ArrowDownUp,
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Clock3,
  Code2,
  Layers3,
  Search,
  Target,
  X
} from 'lucide-react';

import { Link } from 'react-router-dom';
import './mentorProjets.css';

function MentorProjets() {

  const [projetsBackend, setProjetsBackend] = useState([]);
  const [search, setSearch] = useState('');
  const [expandedProject, setExpandedProject] = useState(null);
  const [sortOrder, setSortOrder] = useState('recent');

  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState('');

  // 1. Charger uniquement les projets du Mentor connecté
  useEffect(() => {
    const auth = sessionStorage.getItem('auth');

    if (!auth) {
      setErreur('Veuillez vous connecter.');
      setLoading(false);
      return;
    }

    axios.get('http://localhost:8080/api/projets')
      .then(res => {
        const loginConnecte = atob(auth).split(':')[0];

        const mesProjets = res.data.filter(
          projet => projet.mentor?.compte?.login === loginConnecte
        );

        setProjetsBackend(mesProjets);
      })
      .catch(error => {
        console.error('Erreur projets :', error);
        setErreur('Impossible de charger les projets.');
      })
      .finally(() => setLoading(false));

  }, []);

  // 2. Adapter les données du Backend au design existant
  const projects = useMemo(() => {
    return projetsBackend.map(projet => ({
      id: projet.id,
      title: projet.titre || 'Projet sans titre',

      session: projet.dateDebut || 'Non renseignée',

      duration:
        `${projet.dateDebut || '—'} au ${projet.dateFin || '—'}`,

      icon: Code2,
      color: 'blue',

      skills: projet.competences
        ?.map(cp => cp.competence?.libelle)
        .filter(Boolean) || [],

      objectives: projet.objectis
        ? [projet.objectis]
        : [],

      tasks: projet.taches
        ?.map(tache => tache.libelle)
        .filter(Boolean) || []
    }));
  }, [projetsBackend]);

  // 3. Recherche et tri
  const visibleProjects = useMemo(() => {

    const query = search.trim().toLowerCase();

    return projects
      .filter(project => {
        const contenu = `
          ${project.title}
          ${project.session}
          ${project.skills.join(' ')}
        `.toLowerCase();

        return contenu.includes(query);
      })
      .sort((a, b) =>
        sortOrder === 'recent'
          ? b.id - a.id
          : a.id - b.id
      );

  }, [projects, search, sortOrder]);

  // 4. Statistiques
  const totalObjectifs = projects.reduce(
    (total, project) => total + project.objectives.length,
    0
  );

  const totalTaches = projects.reduce(
    (total, project) => total + project.tasks.length,
    0
  );

  return (
    <div className="mentor-projects">

      {/* EN-TÊTE */}
      <section className="mentor-projects-hero">

        <div className="mentor-projects-hero-copy">
          <span className="mentor-projects-eyebrow">
            <BookOpenCheck size={15} />
            BIBLIOTHÈQUE DE PROJETS
          </span>

          <h1>Mes projets de stage</h1>

          <p>
            Consultez les projets que vous encadrez,
            leurs objectifs, compétences et tâches.
          </p>
        </div>

        <Link
          className="mentor-projects-create"
          to="/mentor/formulaireProjet"
        >
          <span>＋</span>
          Proposer un projet
        </Link>

        <div className="mentor-projects-hero-art" aria-hidden="true">
          <span className="mentor-projects-art-orbit" />

          <span className="mentor-projects-art-icon">
            <Code2 size={29} />
          </span>

          <span className="mentor-projects-art-dot" />
        </div>

      </section>

      {/* STATISTIQUES */}
      <section
        className="mentor-projects-overview"
        aria-label="Résumé des fiches"
      >

        <article className="mentor-projects-stat">
          <span className="mentor-projects-stat-icon green">
            <Layers3 size={19} />
          </span>

          <div>
            <span>Mes projets</span>
            <strong>
              {projects.length.toString().padStart(2, '0')}
            </strong>
          </div>

          <small>projets enregistrés</small>
        </article>

        <article className="mentor-projects-stat">
          <span className="mentor-projects-stat-icon amber">
            <Target size={19} />
          </span>

          <div>
            <span>Objectifs définis</span>
            <strong>{totalObjectifs}</strong>
          </div>

          <small>pour guider les stagiaires</small>
        </article>

        <article className="mentor-projects-stat">
          <span className="mentor-projects-stat-icon blue">
            <CheckCircle2 size={19} />
          </span>

          <div>
            <span>Tâches structurées</span>
            <strong>{totalTaches}</strong>
          </div>

          <small>tâches enregistrées</small>
        </article>

      </section>

      {/* LISTE DES PROJETS */}
      <section className="mentor-projects-library">

        <div className="mentor-projects-library-heading">

          <div>
            <h2>Explorer mes projets</h2>
            <p>
              Retrouvez les fiches de vos projets de stage.
            </p>
          </div>

          <label className="mentor-projects-sort">
            <ArrowDownUp size={15} />

            <span className="mentor-visually-hidden">
              Trier les projets
            </span>

            <select
              value={sortOrder}
              onChange={e => setSortOrder(e.target.value)}
            >
              <option value="recent">Plus récents</option>
              <option value="oldest">Plus anciens</option>
            </select>
          </label>

        </div>

        {/* RECHERCHE */}
        <div className="mentor-projects-toolbar">

          <div
            className="mentor-projects-filters"
            role="group"
            aria-label="Projets"
          >
            <button
              className="active"
              type="button"
            >
              <Layers3 size={15} />
              Toutes les fiches
            </button>
          </div>

          <label className="mentor-projects-search">
            <Search size={17} />

            <span className="mentor-visually-hidden">
              Rechercher un projet
            </span>

            <input
              type="search"
              placeholder="Projet, date, compétence..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

            {search && (
              <button
                type="button"
                aria-label="Effacer la recherche"
                onClick={() => setSearch('')}
              >
                <X size={15} />
              </button>
            )}
          </label>

        </div>

        <div
          className="mentor-projects-results"
          aria-live="polite"
        >
          <span>
            {visibleProjects.length}
            {' '}
            {visibleProjects.length > 1
              ? 'fiches trouvées'
              : 'fiche trouvée'}
          </span>

          <span>Mes projets enregistrés</span>
        </div>

        {/* CHARGEMENT / ERREUR */}
        {loading && <p>Chargement des projets...</p>}

        {erreur && <p role="alert">{erreur}</p>}

        {/* CARTES DES PROJETS */}
        {!loading && !erreur && visibleProjects.length > 0 && (

          <div className="mentor-projects-list">

            {visibleProjects.map((project, index) => {

              const Icon = project.icon;
              const expanded = expandedProject === project.id;

              return (
                <article
                  className={`mentor-project-card ${
                    expanded ? 'expanded' : ''
                  }`}
                  key={project.id}
                >

                  <div
                    className={`mentor-project-card-icon ${project.color}`}
                  >
                    <Icon size={23} strokeWidth={1.8} />
                  </div>

                  <div className="mentor-project-card-main">

                    {/* INFORMATIONS */}
                    <div className="mentor-project-meta">

                      <span className="mentor-project-session">
                        <span />
                        Début : {project.session}
                      </span>

                      <span className="mentor-project-separator">
                        ·
                      </span>

                      <span className="mentor-project-duration">
                        <Clock3 size={13} />
                        {project.duration}
                      </span>

                      <span
                        className={`mentor-project-number ${project.color}`}
                      >
                        FICHE {String(index + 1).padStart(2, '0')}
                      </span>

                    </div>

                    <h3>{project.title}</h3>

                    {/* COMPÉTENCES */}
                    <div className="mentor-project-skills">

                      <span className="mentor-project-skills-label">
                        Compétences ciblées
                      </span>

                      {project.skills.length > 0 ? (
                        project.skills.map(skill => (
                          <span
                            className="mentor-project-skill"
                            key={skill}
                          >
                            {skill}
                          </span>
                        ))
                      ) : (
                        <span>Aucune compétence renseignée</span>
                      )}

                    </div>

                    {/* RÉSUMÉ */}
                    <div className="mentor-project-card-footer">

                      <div className="mentor-project-counts">

                        <span>
                          <Target size={15} />

                          <strong>
                            {project.objectives.length}
                          </strong>

                          {project.objectives.length === 1
                            ? ' objectif'
                            : ' objectifs'}
                        </span>

                        <i />

                        <span>
                          <CheckCircle2 size={15} />

                          <strong>
                            {project.tasks.length}
                          </strong>

                          {project.tasks.length === 1
                            ? ' tâche définie'
                            : ' tâches définies'}
                        </span>

                      </div>

                      <button
                        className="mentor-project-details"
                        type="button"
                        aria-expanded={expanded}
                        onClick={() =>
                          setExpandedProject(
                            expanded ? null : project.id
                          )
                        }
                      >
                        {expanded
                          ? 'Fermer la fiche'
                          : 'Voir la fiche complète'}

                        <ArrowRight size={16} />
                      </button>

                    </div>

                    {/* DÉTAILS DU PROJET */}
                    {expanded && (

                      <div className="mentor-project-expanded">

                        <div>
                          <h4>
                            <Target size={16} />
                            Objectifs pédagogiques
                          </h4>

                          {project.objectives.length > 0 ? (
                            <ol>
                              {project.objectives.map((objective, i) => (
                                <li key={i}>{objective}</li>
                              ))}
                            </ol>
                          ) : (
                            <p>Aucun objectif renseigné.</p>
                          )}
                        </div>

                        <div>
                          <h4>
                            <CheckCircle2 size={16} />
                            Tâches proposées
                          </h4>

                          {project.tasks.length > 0 ? (
                            <ol>
                              {project.tasks.map((task, i) => (
                                <li key={i}>{task}</li>
                              ))}
                            </ol>
                          ) : (
                            <p>Aucune tâche renseignée.</p>
                          )}
                        </div>

                      </div>

                    )}

                  </div>
                </article>
              );
            })}

          </div>
        )}

        {/* AUCUN PROJET */}
        {!loading && !erreur && visibleProjects.length === 0 && (

          <div className="mentor-projects-empty">

            <span>
              <Search size={22} />
            </span>

            <h3>
              {projects.length === 0
                ? 'Aucun projet enregistré'
                : 'Aucun projet trouvé'}
            </h3>

            <p>
              {projects.length === 0
                ? "Pour le moment, vous n'avez aucun projet encadré."
                : 'Essayez un autre mot-clé.'}
            </p>

            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
              >
                Réinitialiser la recherche
              </button>
            )}

          </div>

        )}

      </section>
    </div>
  );
}

export default MentorProjets;
