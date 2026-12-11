import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

import {
  ArrowLeft,
  ChevronDown,
  FolderKanban,
  Search,
  UsersRound,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Save,
  Pencil,
  X
} from 'lucide-react';

import './stages.css';

const API = 'http://localhost:8080/api';

function Stages() {

  const navigate = useNavigate();

  const [projets, setProjets] = useState([]);
  const [listeMentors, setListeMentors] = useState([]);
  const [search, setSearch] = useState('');
  const [specialty, setSpecialty] = useState('Tous');
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState('');

  // GESTION DES DATES LIMITES

  const [datesLimites, setDatesLimites] = useState({});
  const [savingProjet, setSavingProjet] = useState(null);
  const [messages, setMessages] = useState({});

  // MODIFICATION DU MENTOR

  const [mentorSelectionne, setMentorSelectionne] = useState(null);

  const [formMentor, setFormMentor] = useState({
    nom: '',
    specialite: ''
  });

  const [savingMentor, setSavingMentor] = useState(false);
  const [erreurMentor, setErreurMentor] = useState('');
  const [messageMentor, setMessageMentor] = useState('');

  const aujourdHui = new Date().toLocaleDateString('sv-SE');

  // AUTHENTIFICATION

  const getConfig = () => ({
    headers: {
      Authorization: `Basic ${sessionStorage.getItem('auth')}`,
      'Content-Type': 'application/json'
    }
  });

  // ==========================================
  // CHARGEMENT DES MENTORS ET DES PROJETS
  // ==========================================

  useEffect(() => {

    Promise.all([

      axios.get(`${API}/projets`),

      axios.get(
        `${API}/mentors`,
        getConfig()
      )

    ])

      .then(([resProjets, resMentors]) => {

        setProjets(resProjets.data);
        setListeMentors(resMentors.data);

        const dates = {};

        resProjets.data.forEach(projet => {

          dates[projet.id] =
            projet.dateLimiteCandidature || '';

        });

        setDatesLimites(dates);

      })

      .catch(error => {

        console.error(
          'Erreur chargement :',
          error
        );

        setErreur(
          'Impossible de charger les mentors et projets.'
        );

      })

      .finally(() => setLoading(false));

  }, []);

  // ==========================================
  // OUVRIR LE MODAL DE MODIFICATION
  // ==========================================

  const ouvrirModificationMentor = (mentor) => {

    setMentorSelectionne(mentor);

    setFormMentor({
      nom: mentor.name || '',
      specialite: mentor.specialty || ''
    });

    setErreurMentor('');
    setMessageMentor('');

  };

  // ==========================================
  // FERMER LE MODAL
  // ==========================================

  const fermerModificationMentor = () => {

    if (savingMentor) return;

    setMentorSelectionne(null);
    setErreurMentor('');

  };

  // ==========================================
  // ENREGISTRER LES MODIFICATIONS DU MENTOR
  // ==========================================

  const enregistrerMentor = async (event) => {

    event.preventDefault();

    if (!mentorSelectionne || savingMentor) return;

    if (!formMentor.nom.trim()) {

      setErreurMentor(
        'Veuillez renseigner le nom du mentor.'
      );

      return;

    }

    if (!formMentor.specialite.trim()) {

      setErreurMentor(
        'Veuillez renseigner la spécialité du mentor.'
      );

      return;

    }

    try {

      setSavingMentor(true);
      setErreurMentor('');

      const response = await axios.put(

        `${API}/mentors/${mentorSelectionne.id}`,

        {
          nom: formMentor.nom.trim(),
          specialite: formMentor.specialite.trim()
        },

        getConfig()

      );

      const mentorModifie = response.data;

      // Actualiser la liste des mentors

      setListeMentors(previous =>
        previous.map(mentor =>
          mentor.id === mentorSelectionne.id
            ? { ...mentor, ...mentorModifie }
            : mentor
        )
      );

      // Actualiser les informations du mentor
      // dans les projets associés

      setProjets(previous =>
        previous.map(projet =>
          projet.mentor?.id === mentorSelectionne.id
            ? {
                ...projet,
                mentor: {
                  ...projet.mentor,
                  ...mentorModifie
                }
              }
            : projet
        )
      );

      setSpecialty('Tous');

      setMentorSelectionne(null);

      setMessageMentor(
        'Les informations du mentor ont été modifiées avec succès.'
      );

    } catch (error) {

      console.error(
        'Erreur modification mentor :',
        error
      );

      if (error.response?.status === 401) {

        setErreurMentor(
          'Veuillez vous reconnecter.'
        );

      } else if (error.response?.status === 403) {

        setErreurMentor(
          'Vous ne disposez pas des autorisations nécessaires.'
        );

      } else {

        setErreurMentor(
          error.response?.data?.message ||
          'Impossible de modifier le mentor.'
        );

      }

    } finally {

      setSavingMentor(false);

    }

  };

  // ==========================================
  // MODIFIER LA DATE DANS LE FORMULAIRE
  // ==========================================

  const modifierDate = (projetId, valeur) => {

    setDatesLimites(previous => ({
      ...previous,
      [projetId]: valeur
    }));

    setMessages(previous => ({
      ...previous,
      [projetId]: null
    }));

  };

  // ==========================================
  // ENREGISTRER LA DATE LIMITE
  // ==========================================

  const enregistrerDateLimite = async (projet) => {

    if (savingProjet !== null) return;

    const dateLimite = datesLimites[projet.id];

    if (!dateLimite) {

      setMessages(previous => ({
        ...previous,
        [projet.id]: {
          type: 'error',
          texte: 'Veuillez choisir une date limite.'
        }
      }));

      return;

    }

    if (dateLimite < aujourdHui) {

      setMessages(previous => ({
        ...previous,
        [projet.id]: {
          type: 'error',
          texte: 'La date limite ne peut pas être dans le passé.'
        }
      }));

      return;

    }

    if (
      projet.dateDebut &&
      dateLimite >= projet.dateDebut
    ) {

      setMessages(previous => ({
        ...previous,
        [projet.id]: {
          type: 'error',
          texte: 'La date limite doit être avant le début du stage.'
        }
      }));

      return;

    }

    try {

      setSavingProjet(projet.id);

      setMessages(previous => ({
        ...previous,
        [projet.id]: null
      }));

      const response = await axios.patch(

        `${API}/projets/${projet.id}/date-limite`,

        {
          dateLimite: dateLimite
        },

        getConfig()

      );

      setProjets(previous =>
        previous.map(item =>
          item.id === projet.id
            ? {
                ...item,
                ...response.data,
                dateLimiteCandidature:
                  response.data.dateLimiteCandidature
              }
            : item
        )
      );

      setDatesLimites(previous => ({
        ...previous,
        [projet.id]:
          response.data.dateLimiteCandidature
      }));

      setMessages(previous => ({
        ...previous,
        [projet.id]: {
          type: 'success',
          texte: 'Date limite enregistrée avec succès.'
        }
      }));

    } catch (error) {

      console.error(
        'Erreur enregistrement date limite :',
        error
      );

      let message =
        'Impossible d’enregistrer la date limite.';

      if (error.response?.status === 401) {

        message =
          'Veuillez vous reconnecter.';

      } else if (error.response?.status === 403) {

        message =
          'Vous n’avez pas l’autorisation de modifier cette date.';

      } else if (
        typeof error.response?.data?.message === 'string'
      ) {

        message = error.response.data.message;

      }

      setMessages(previous => ({
        ...previous,
        [projet.id]: {
          type: 'error',
          texte: message
        }
      }));

    } finally {

      setSavingProjet(null);

    }

  };

  // ==========================================
  // REGROUPER LES PROJETS PAR MENTOR
  // ==========================================

  const mentors = useMemo(() => {

    return listeMentors.map(mentor => ({

      id: mentor.id,

      name: mentor.nom,

      specialty: mentor.specialite,

      initials: (mentor.nom || '?')
        .split(' ')
        .filter(Boolean)
        .map(mot => mot.charAt(0))
        .join('')
        .slice(0, 2)
        .toUpperCase(),

      projects: projets.filter(
        projet => projet.mentor?.id === mentor.id
      )

    }));

  }, [listeMentors, projets]);

  // ==========================================
  // SPÉCIALITÉS
  // ==========================================

  const specialties = [

    ...new Set(
      mentors.map(m => m.specialty).filter(Boolean)
    )

  ];

  // ==========================================
  // RECHERCHE ET FILTRE
  // ==========================================

  const filteredMentors = useMemo(() => {

    return mentors.filter(mentor => {

      const contenu = `
        ${mentor.name || ''}
        ${mentor.specialty || ''}
        ${mentor.projects.map(p => p.titre || '').join(' ')}
      `.toLowerCase();

      const rechercheOK = contenu.includes(
        search.toLowerCase()
      );

      const specialiteOK =
        specialty === 'Tous' ||
        mentor.specialty === specialty;

      return rechercheOK && specialiteOK;

    });

  }, [mentors, search, specialty]);

  // ==========================================
  // STATISTIQUES
  // ==========================================

  const projectCount = filteredMentors.reduce(
    (total, mentor) =>
      total + mentor.projects.length,
    0
  );

  const mentorsAvecProjets = filteredMentors.filter(
    mentor => mentor.projects.length > 0
  ).length;

  const projetsSansDate = projets.filter(
    projet => !projet.dateLimiteCandidature
  ).length;

  // ==========================================
  // STATUT DU STAGE
  // ==========================================

  const getProjectStatus = (projet) => {

    if (!projet.dateDebut || !projet.dateFin) {

      return 'Dates non renseignées';

    }

    if (aujourdHui < projet.dateDebut) {

      return 'À venir';

    }

    if (aujourdHui > projet.dateFin) {

      return 'Terminé';

    }

    return 'En cours';

  };

  // ==========================================
  // STATUT DES CANDIDATURES
  // ==========================================

  const getPublicationStatus = (projet) => {

    if (!projet.dateLimiteCandidature) {

      return {
        label: 'Non publié',
        couleur: '#a16b18',
        background: '#fff4df'
      };

    }

    if (aujourdHui > projet.dateLimiteCandidature) {

      return {
        label: 'Candidatures clôturées',
        couleur: '#a94442',
        background: '#fceaea'
      };

    }

    return {
      label: 'Candidatures ouvertes',
      couleur: '#397552',
      background: '#e8f3eb'
    };

  };

  // ==========================================
  // INTERFACE
  // ==========================================

  return (

    <div className="mentors-page">

      {/* EN-TÊTE */}

      <header className="mentors-header">

        <div className="mentors-heading">

          <button
            className="mentors-back"
            type="button"
            aria-label="Retour au tableau de bord"
            onClick={() => navigate('/serviceRH')}
          >

            <ArrowLeft size={17} />

          </button>

          <div>

            <p>ENCADREMENT DES STAGES</p>

            <h1>Mentors &amp; Projets</h1>

          </div>

        </div>

        <span className="mentors-count">

          {projectCount} projet
          {projectCount > 1 ? 's' : ''}

        </span>

      </header>

      {/* STATISTIQUES */}

      <section
        className="mentors-summary"
        aria-label="Résumé de l'encadrement"
      >

        <article>

          <span className="mentors-summary-icon">

            <UsersRound size={19} />

          </span>

          <div>

            <small>Mentors avec projets</small>

            <strong>{mentorsAvecProjets}</strong>

          </div>

        </article>

        <article>

          <span className="mentors-summary-icon green">

            <FolderKanban size={19} />

          </span>

          <div>

            <small>Projets encadrés</small>

            <strong>{projectCount}</strong>

          </div>

        </article>

        <article>

          <span
            className="mentors-summary-icon"
            style={{
              backgroundColor: '#fff4df',
              color: '#a16b18'
            }}
          >

            <Clock3 size={19} />

          </span>

          <div>

            <small>Dates limites à définir</small>

            <strong>{projetsSansDate}</strong>

          </div>

        </article>

      </section>

      {/* RECHERCHE ET FILTRE */}

      <div className="mentors-toolbar">

        <label className="mentors-search">

          <Search
            size={16}
            aria-hidden="true"
          />

          <input
            type="search"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Rechercher un mentor ou un projet"
          />

        </label>

        <label className="mentors-filter">

          <select
            value={specialty}
            onChange={e => setSpecialty(e.target.value)}
          >

            <option value="Tous">

              Toutes les spécialités

            </option>

            {specialties.map(spec => (

              <option
                key={spec}
                value={spec}
              >

                {spec}

              </option>

            ))}

          </select>

          <ChevronDown
            size={15}
            aria-hidden="true"
          />

        </label>

      </div>

      {/* MESSAGE DE MODIFICATION DU MENTOR */}

      {messageMentor && (

        <div
          role="status"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '14px 16px',
            backgroundColor: '#e8f3eb',
            border: '1px solid #cce3d1',
            borderRadius: '10px',
            color: '#397552',
            fontSize: '13px'
          }}
        >

          <CheckCircle2 size={19} />

          <span style={{ flex: 1 }}>
            {messageMentor}
          </span>

          <button
            type="button"
            aria-label="Fermer le message"
            onClick={() => setMessageMentor('')}
            style={{
              border: 'none',
              background: 'transparent',
              color: '#397552',
              cursor: 'pointer'
            }}
          >
            <X size={17} />
          </button>

        </div>

      )}

      {/* CHARGEMENT */}

      {loading && (

        <p>Chargement des projets...</p>

      )}

      {erreur && (

        <p role="alert">{erreur}</p>

      )}

      {/* CARTES DES MENTORS */}

      {!loading && !erreur && (

        <section
          className="mentors-grid"
          aria-label="Mentors et projets encadrés"
        >

          {filteredMentors.map(mentor => (

            <article
              className="mentor-card"
              key={mentor.id}
            >

              <header className="mentor-card-header">

                <div className="mentor-avatar">

                  {mentor.initials}

                </div>

                <div className="mentor-info">

                  <h2>{mentor.name}</h2>

                  <p>

                    {mentor.specialty || 'Non renseignée'}

                  </p>

                </div>

                {/* BOUTON MODIFIER LE PROFIL */}

                <button
                  type="button"
                  onClick={() =>
                    ouvrirModificationMentor(mentor)
                  }
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '7px',
                    padding: '9px 12px',
                    backgroundColor: '#f0f6f1',
                    color: '#397552',
                    border: '1px solid #d1e2d5',
                    borderRadius: '8px',
                    fontSize: '11px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    flexShrink: 0
                  }}
                >

                  <Pencil size={14} />

                  Modifier le profil

                </button>

              </header>

              {/* NOMBRE DE PROJETS */}

              <div className="mentor-projects-heading">

                <span>Projets encadrés</span>

                <strong>

                  {mentor.projects.length}

                </strong>

              </div>

              {/* PROJETS DU MENTOR */}

              <div className="mentor-projects">

                {mentor.projects.length === 0 && (

                  <p
                    style={{
                      color: '#829087',
                      fontSize: '13px',
                      textAlign: 'center',
                      padding: '20px'
                    }}
                  >

                    Aucun projet proposé pour le moment.

                  </p>

                )}

                {mentor.projects.map(projet => {

                  const statut =
                    getProjectStatus(projet);

                  const publication =
                    getPublicationStatus(projet);

                  const message =
                    messages[projet.id];

                  const enregistrement =
                    savingProjet === projet.id;

                  return (

                    <article
                      className="mentor-project"
                      key={projet.id}
                    >

                      <div className="mentor-project-icon">

                        <FolderKanban size={17} />

                      </div>

                      <div
                        className="mentor-project-main"
                        style={{
                          flex: 1,
                          minWidth: 0
                        }}
                      >

                        {/* TITRE ET STATUT DU STAGE */}

                        <div className="mentor-project-topline">

                          <h3>{projet.titre}</h3>

                          <span
                            className={`project-status ${
                              statut === 'En cours'
                                ? 'active'
                                : 'upcoming'
                            }`}
                          >

                            {statut}

                          </span>

                        </div>

                        {/* DATES DU STAGE */}

                        <div className="mentor-project-meta">

                          <span>

                            <small>Date de début</small>

                            <strong>

                              {projet.dateDebut || '—'}

                            </strong>

                          </span>

                          <span>

                            <small>Date de fin</small>

                            <strong>

                              {projet.dateFin || '—'}

                            </strong>

                          </span>

                        </div>

                        {/* GESTION DE LA DATE LIMITE */}

                        <div
                          style={{
                            marginTop: '16px',
                            paddingTop: '14px',
                            borderTop: '1px solid #dce6dd'
                          }}
                        >

                          {/* STATUT DE PUBLICATION */}

                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              padding: '6px 10px',
                              borderRadius: '7px',
                              fontSize: '11px',
                              fontWeight: '600',
                              backgroundColor:
                                publication.background,
                              color:
                                publication.couleur
                            }}
                          >

                            {projet.dateLimiteCandidature &&
                            aujourdHui <=
                              projet.dateLimiteCandidature ? (

                              <CheckCircle2 size={13} />

                            ) : (

                              <Clock3 size={13} />

                            )}

                            {publication.label}

                          </span>

                          {/* DATE LIMITE ACTUELLE */}

                          <div
                            style={{
                              marginTop: '12px',
                              fontSize: '12px',
                              color: '#52675a'
                            }}
                          >

                            Date limite actuelle :

                            <strong
                              style={{
                                marginLeft: '6px'
                              }}
                            >

                              {projet.dateLimiteCandidature ||
                                'Non définie'}

                            </strong>

                          </div>

                          {/* CHAMP DATE LIMITE */}

                          <label
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                              fontSize: '12px',
                              fontWeight: '600',
                              color: '#52675a',
                              marginTop: '12px',
                              marginBottom: '8px'
                            }}
                          >

                            <CalendarDays size={15} />

                            Date limite de candidature

                          </label>

                          <input
                            type="date"
                            aria-label={`Date limite de ${projet.titre}`}
                            value={
                              datesLimites[projet.id] || ''
                            }
                            min={aujourdHui}
                            disabled={enregistrement}
                            onChange={event =>
                              modifierDate(
                                projet.id,
                                event.target.value
                              )
                            }
                            style={{
                              width: '100%',
                              boxSizing: 'border-box',
                              padding: '10px 12px',
                              border: '1px solid #dce6dd',
                              borderRadius: '9px',
                              backgroundColor: '#ffffff',
                              color: '#26382c',
                              fontSize: '13px',
                              fontFamily: 'inherit',
                              outline: 'none'
                            }}
                          />

                          {/* BOUTON ENREGISTRER */}

                          <button
                            type="button"
                            disabled={
                              savingProjet !== null ||
                              !datesLimites[projet.id] ||
                              datesLimites[projet.id] ===
                                projet.dateLimiteCandidature
                            }
                            onClick={() =>
                              enregistrerDateLimite(projet)
                            }
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '8px',
                              width: '100%',
                              marginTop: '10px',
                              padding: '11px 12px',
                              backgroundColor: '#416c50',
                              color: '#ffffff',
                              border: 'none',
                              borderRadius: '9px',
                              fontSize: '12px',
                              fontWeight: '600',
                              cursor:
                                savingProjet !== null ||
                                !datesLimites[projet.id] ||
                                datesLimites[projet.id] ===
                                  projet.dateLimiteCandidature
                                  ? 'not-allowed'
                                  : 'pointer',
                              opacity:
                                savingProjet !== null ||
                                !datesLimites[projet.id] ||
                                datesLimites[projet.id] ===
                                  projet.dateLimiteCandidature
                                  ? 0.6
                                  : 1
                            }}
                          >

                            <Save size={15} />

                            {enregistrement

                              ? 'Enregistrement...'

                              : projet.dateLimiteCandidature

                                ? 'Modifier la date limite'

                                : 'Enregistrer et publier'}

                          </button>

                          {/* MESSAGE DE CONFIRMATION */}

                          {message && (

                            <div
                              role="status"
                              style={{
                                marginTop: '10px',
                                padding: '10px',
                                borderRadius: '8px',
                                fontSize: '12px',
                                backgroundColor:
                                  message.type === 'success'
                                    ? '#e8f3eb'
                                    : '#fceaea',
                                color:
                                  message.type === 'success'
                                    ? '#397552'
                                    : '#a94442'
                              }}
                            >

                              {message.texte}

                            </div>

                          )}

                        </div>

                      </div>

                    </article>

                  );

                })}

              </div>

            </article>

          ))}

        </section>

      )}

      {/* AUCUN RÉSULTAT */}

      {!loading &&
        !erreur &&
        filteredMentors.length === 0 && (

          <div className="mentors-empty">

            <FolderKanban size={28} />

            <h3>Aucun résultat</h3>

            <p>
              Aucun mentor ou projet ne correspond
              à votre recherche.
            </p>

          </div>

        )}

      {/* ==========================================
          MODAL MODIFICATION DU MENTOR
      ========================================== */}

      {mentorSelectionne && (

        <div
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              fermerModificationMentor();
            }
          }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 2000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            backgroundColor: 'rgba(25, 40, 30, 0.55)',
            backdropFilter: 'blur(4px)'
          }}
        >

          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="modifier-mentor-title"
            style={{
              width: '100%',
              maxWidth: '500px',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxSizing: 'border-box',
              backgroundColor: '#ffffff',
              borderRadius: '18px',
              padding: '26px',
              boxShadow: '0 20px 60px rgba(0,0,0,0.2)'
            }}
          >

            {/* HEADER DU MODAL */}

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                paddingBottom: '20px',
                borderBottom: '1px solid #e2ebe3'
              }}
            >

              <div
                style={{
                  width: '48px',
                  height: '48px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#e8f3eb',
                  color: '#397552',
                  borderRadius: '12px',
                  flexShrink: 0
                }}
              >

                <Pencil size={22} />

              </div>

              <div style={{ flex: 1 }}>

                <h2
                  id="modifier-mentor-title"
                  style={{
                    margin: 0,
                    color: '#254c35',
                    fontSize: '20px'
                  }}
                >

                  Modifier le mentor

                </h2>

                <p
                  style={{
                    margin: '6px 0 0',
                    fontSize: '12px',
                    color: '#78877c'
                  }}
                >

                  Informations du profil

                </p>

              </div>

              <button
                type="button"
                aria-label="Fermer"
                disabled={savingMentor}
                onClick={fermerModificationMentor}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '35px',
                  height: '35px',
                  border: '1px solid #e2ebe3',
                  borderRadius: '8px',
                  backgroundColor: '#ffffff',
                  color: '#718075',
                  cursor: 'pointer'
                }}
              >

                <X size={19} />

              </button>

            </div>

            {/* FORMULAIRE */}

            <form
              onSubmit={enregistrerMentor}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '20px',
                paddingTop: '24px'
              }}
            >

              {/* NOM DU MENTOR */}

              <label
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '9px',
                  fontSize: '13px',
                  fontWeight: '600',
                  color: '#354c3b'
                }}
              >

                Nom complet

                <input
                  type="text"
                  autoFocus
                  required
                  disabled={savingMentor}
                  value={formMentor.nom}
                  onChange={event =>
                    setFormMentor(previous => ({
                      ...previous,
                      nom: event.target.value
                    }))
                  }
                  placeholder="Nom du mentor"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '13px',
                    border: '1px solid #dce6dd',
                    borderRadius: '9px',
                    backgroundColor: '#f9fbf9',
                    fontSize: '14px',
                    fontFamily: 'inherit',
                    color: '#26382c'
                  }}
                />

              </label>

              {/* SPÉCIALITÉ */}

              <label
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '9px',
                  fontSize: '13px',
                  fontWeight: '600',
                  color: '#354c3b'
                }}
              >

                Spécialité

                <input
                  type="text"
                  required
                  disabled={savingMentor}
                  value={formMentor.specialite}
                  onChange={event =>
                    setFormMentor(previous => ({
                      ...previous,
                      specialite: event.target.value
                    }))
                  }
                  placeholder="Spécialité du mentor"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '13px',
                    border: '1px solid #dce6dd',
                    borderRadius: '9px',
                    backgroundColor: '#f9fbf9',
                    fontSize: '14px',
                    fontFamily: 'inherit',
                    color: '#26382c'
                  }}
                />

              </label>

              {/* MESSAGE D'ERREUR */}

              {erreurMentor && (

                <div
                  role="alert"
                  style={{
                    padding: '12px',
                    backgroundColor: '#fceaea',
                    color: '#a94442',
                    borderRadius: '8px',
                    fontSize: '13px'
                  }}
                >

                  {erreurMentor}

                </div>

              )}

              {/* BOUTONS */}

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  gap: '12px',
                  paddingTop: '20px',
                  borderTop: '1px solid #e2ebe3'
                }}
              >

                <button
                  type="button"
                  disabled={savingMentor}
                  onClick={fermerModificationMentor}
                  style={{
                    padding: '12px 20px',
                    border: '1px solid #dce6dd',
                    borderRadius: '9px',
                    backgroundColor: '#ffffff',
                    color: '#52675a',
                    fontSize: '13px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >

                  Annuler

                </button>

                <button
                  type="submit"
                  disabled={savingMentor}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    padding: '12px 20px',
                    border: 'none',
                    borderRadius: '9px',
                    backgroundColor: '#397552',
                    color: '#ffffff',
                    fontSize: '13px',
                    fontWeight: '600',
                    cursor: savingMentor
                      ? 'not-allowed'
                      : 'pointer',
                    opacity: savingMentor ? 0.6 : 1
                  }}
                >

                  <Save size={16} />

                  {savingMentor
                    ? 'Enregistrement...'
                    : 'Enregistrer'}

                </button>

              </div>

            </form>

          </section>

        </div>

      )}

    </div>

  );

}

export default Stages;