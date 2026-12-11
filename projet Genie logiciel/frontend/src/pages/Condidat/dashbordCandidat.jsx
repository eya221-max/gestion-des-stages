import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

import {
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Plus,
  Search,
  Send,
  UserRound,
  X
} from 'lucide-react';

import './dashbordCandidat.css';

const API = 'http://localhost:8080/api';

const initialForm = {
  nomCandidat: '',
  email: '',
  niveauId: '',
  competenceInput: '',
  competences: []
};

// Vérifier la date limite
function candidatureOuverte(dateLimite) {
  const aujourdHui = new Date().toLocaleDateString('sv-SE');

  return Boolean(dateLimite) && dateLimite >= aujourdHui;
}

// Formater les dates
function formatDate(date) {
  if (!date) return 'Non renseignée';

  const parties = String(date).split('-');

  if (parties.length !== 3) return String(date);

  return `${parties[2]}/${parties[1]}/${parties[0]}`;
}

function normaliserCompetence(libelle) {
  return String(libelle || '').trim().toLowerCase();
}

function DashbordCandidat() {

  const navigate = useNavigate();

  const [offers, setOffers] = useState([]);
  const [niveaux, setNiveaux] = useState([]);
  const [competencesBDD, setCompetencesBDD] = useState([]);

  const [search, setSearch] = useState('');
  const [selectedLevel, setSelectedLevel] =
    useState('Tous les niveaux');

  const [expandedOffer, setExpandedOffer] = useState(null);

  const [loadingOffers, setLoadingOffers] = useState(true);
  const [loadingCompetences, setLoadingCompetences] =
    useState(true);

  const [error, setError] = useState('');
  const [competencesError, setCompetencesError] = useState('');

  // Modal candidature

  const [selectedOffer, setSelectedOffer] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [addingSkill, setAddingSkill] = useState(false);
  const [success, setSuccess] = useState(false);

  // ==========================================
  // CHARGEMENT DES PROJETS
  // ==========================================

  useEffect(() => {

    axios.get(`${API}/projets`)

      .then(response => {

        const projets = Array.isArray(response.data)
          ? response.data
          : [];

        const offres = projets

          .filter(projet =>
            candidatureOuverte(projet.dateLimiteCandidature)
          )

          .map(projet => ({

            id: projet.id,

            title: projet.titre || 'Projet sans titre',

            mentor: projet.mentor?.nom || 'Non renseigné',

            startDate: projet.dateDebut || null,

            endDate: projet.dateFin || null,

            deadline: projet.dateLimiteCandidature || null,

            description:
              projet.description
              || projet.objectis
              || projet.objectifs
              || '',

            skills: Array.isArray(projet.competences)
              ? projet.competences
                  .map(cp => cp.competence?.libelle)
                  .filter(Boolean)
              : [],

            levels: Array.isArray(projet.niveau)
              ? projet.niveau
                  .map(n => n.niveau)
                  .filter(Boolean)
              : [],

            tasks: Array.isArray(projet.taches)
              ? projet.taches
                  .map(t => t.libelle)
                  .filter(Boolean)
              : []

          }));

        setOffers(offres);

      })

      .catch(err => {

        console.error(err);

        setError('Impossible de charger les projets.');

      })

      .finally(() => {

        setLoadingOffers(false);

      });

  }, []);

  // ==========================================
  // CHARGEMENT DES NIVEAUX ET COMPÉTENCES
  // ==========================================

  useEffect(() => {

    axios.get(`${API}/niveaux`)

      .then(res => {

        setNiveaux(
          Array.isArray(res.data) ? res.data : []
        );

      })

      .catch(err => {

        console.error('Erreur chargement niveaux :', err);

      });

    axios.get(`${API}/competences`)

      .then(res => {

        setCompetencesBDD(
          Array.isArray(res.data) ? res.data : []
        );

        setCompetencesError('');

      })

      .catch(err => {

        console.error(
          'Erreur chargement compétences :',
          err
        );

        setCompetencesError(
          'Impossible de charger les compétences.'
        );

      })

      .finally(() => {

        setLoadingCompetences(false);

      });

  }, []);

  // ==========================================
  // COMPÉTENCES DISPONIBLES
  // ==========================================

  const competencesDisponibles = useMemo(() => {

    return competencesBDD

      .filter(c =>
        c.id != null &&
        c.libelle &&
        !form.competences.some(
          selection => String(selection.id) === String(c.id)
        )
      )

      .sort((a, b) =>
        a.libelle.localeCompare(b.libelle, 'fr')
      );

  }, [competencesBDD, form.competences]);

  // ==========================================
  // NIVEAUX DISPONIBLES
  // ==========================================

  const availableLevels = useMemo(() => [

    'Tous les niveaux',

    ...new Set(
      offers.flatMap(offer => offer.levels)
    )

  ], [offers]);

  // ==========================================
  // RECHERCHE ET FILTRE
  // ==========================================

  const filteredOffers = useMemo(() => {

    const query = search.trim().toLowerCase();

    return offers.filter(offer => {

      const contenu = [

        offer.title,
        offer.mentor,
        ...offer.skills,
        ...offer.levels

      ].join(' ').toLowerCase();

      const matchSearch = contenu.includes(query);

      const matchLevel =
        selectedLevel === 'Tous les niveaux'
        || offer.levels.includes(selectedLevel);

      return matchSearch && matchLevel;

    });

  }, [offers, search, selectedLevel]);

  // ==========================================
  // STATISTIQUES
  // ==========================================

  const totalMentors = new Set(

    offers
      .map(offer => offer.mentor)
      .filter(nom => nom !== 'Non renseigné')

  ).size;

  const totalTaches = offers.reduce(

    (total, offer) => total + offer.tasks.length,

    0

  );

  // ==========================================
  // DÉCONNEXION
  // ==========================================

  const handleLogout = () => {

    sessionStorage.removeItem('auth');
    sessionStorage.removeItem('compte');
    sessionStorage.removeItem('login');
    sessionStorage.removeItem('role');

    navigate('/connexion', { replace: true });

  };

  // ==========================================
  // OUVRIR MODAL
  // ==========================================

  const ouvrirModal = offre => {

    if (!candidatureOuverte(offre.deadline)) {

      setOffers(previous =>
        previous.filter(item =>
          candidatureOuverte(item.deadline)
        )
      );

      return;

    }

    setSelectedOffer(offre);

    setForm({
      ...initialForm,
      competences: []
    });

    setFormError('');
    setSuccess(false);

  };

  // ==========================================
  // FERMER MODAL
  // ==========================================

  const fermerModal = () => {

    if (submitting || addingSkill) return;

    setSelectedOffer(null);
    setFormError('');
    setSuccess(false);

  };

  // ==========================================
  // SÉLECTIONNER UNE COMPÉTENCE EXISTANTE
  // ==========================================

  const selectionnerCompetence = competenceId => {

    if (!competenceId) return;

    const competence = competencesBDD.find(

      c => String(c.id) === String(competenceId)

    );

    if (!competence) return;

    setForm(previous => {

      const existe = previous.competences.some(

        c =>
          String(c.id) === String(competence.id)
          || normaliserCompetence(c.libelle)
            === normaliserCompetence(competence.libelle)

      );

      if (existe) return previous;

      return {

        ...previous,

        competences: [

          ...previous.competences,

          {
            id: competence.id,
            libelle: competence.libelle
          }

        ]

      };

    });

    setFormError('');

  };

  // ==========================================
  // AJOUTER UNE NOUVELLE COMPÉTENCE
  // ==========================================

  const ajouterCompetence = async () => {

    const valeur = form.competenceInput.trim();

    if (!valeur || addingSkill || submitting) return;

    setFormError('');

    const dejaSelectionnee = form.competences.some(

      c => normaliserCompetence(c.libelle)
        === normaliserCompetence(valeur)

    );

    if (dejaSelectionnee) {

      setFormError('Cette compétence est déjà ajoutée.');

      return;

    }

    // Vérifier si elle existe déjà dans la base

    const competenceExistante = competencesBDD.find(

      c => normaliserCompetence(c.libelle)
        === normaliserCompetence(valeur)

    );

    if (competenceExistante) {

      selectionnerCompetence(competenceExistante.id);

      setForm(previous => ({

        ...previous,
        competenceInput: ''

      }));

      return;

    }

    // Créer une nouvelle compétence dans PostgreSQL

    setAddingSkill(true);

    try {

      const response = await axios.post(

        `${API}/competences`,

        {
          libelle: valeur
        }

      );

      let nouvelleCompetence = response.data;

      // Si le POST ne retourne pas directement la compétence,
      // récupérer la liste actualisée.

      if (!nouvelleCompetence?.id
          || !nouvelleCompetence?.libelle) {

        const listeResponse = await axios.get(
          `${API}/competences`
        );

        const liste = Array.isArray(listeResponse.data)
          ? listeResponse.data
          : [];

        setCompetencesBDD(liste);

        nouvelleCompetence = liste.find(

          c => normaliserCompetence(c.libelle)
            === normaliserCompetence(valeur)

        );

      }

      if (!nouvelleCompetence?.id
          || !nouvelleCompetence?.libelle) {

        throw new Error(
          'La compétence créée est introuvable.'
        );

      }

      // Actualiser les compétences disponibles

      setCompetencesBDD(previous => {

        const existe = previous.some(

          c => String(c.id)
            === String(nouvelleCompetence.id)

        );

        if (existe) return previous;

        return [...previous, nouvelleCompetence];

      });

      // Ajouter automatiquement la compétence au formulaire

      setForm(previous => {

        const existe = previous.competences.some(

          c => String(c.id)
            === String(nouvelleCompetence.id)

        );

        return {

          ...previous,

          competenceInput: '',

          competences: existe

            ? previous.competences

            : [

                ...previous.competences,

                {
                  id: nouvelleCompetence.id,
                  libelle: nouvelleCompetence.libelle
                }

              ]

        };

      });

      setFormError('');

    } catch (err) {

      console.error('Erreur ajout compétence :', err);

      if (err.response?.status === 403
          || err.response?.status === 401) {

        setFormError(
          "Vous n'êtes pas autorisé à créer une compétence."
        );

      } else if (err.response?.status === 405) {

        setFormError(
          "Le backend ne permet pas encore la création des compétences."
        );

      } else {

        setFormError(

          err.response?.data?.message
          || err.message
          || "Impossible d'ajouter cette compétence."

        );

      }

    } finally {

      setAddingSkill(false);

    }

  };

  // ==========================================
  // RETIRER UNE COMPÉTENCE SÉLECTIONNÉE
  // ==========================================

  const supprimerCompetence = competenceId => {

    setForm(previous => ({

      ...previous,

      competences: previous.competences.filter(

        c => String(c.id) !== String(competenceId)

      )

    }));

    setFormError('');

  };

  // ==========================================
  // ENVOYER LA CANDIDATURE
  // ==========================================

  const envoyerCandidature = async event => {

    event.preventDefault();

    if (submitting || addingSkill) return;

    setFormError('');

    if (!selectedOffer) return;

    // Vérifier la date limite

    if (!candidatureOuverte(selectedOffer.deadline)) {

      setFormError(
        'Les candidatures pour ce projet sont clôturées.'
      );

      return;

    }

    // Vérifier les champs obligatoires

    if (

      !form.nomCandidat.trim()
      || !form.email.trim()
      || !form.niveauId

    ) {

      setFormError(
        'Veuillez compléter les champs obligatoires.'
      );

      return;

    }

    if (form.competences.length === 0) {

      setFormError(
        'Sélectionnez au moins une compétence.'
      );

      return;

    }

    // Vérifier si une compétence est encore dans le champ

    if (form.competenceInput.trim()) {

      setFormError(
        'Cliquez sur Ajouter pour enregistrer la compétence saisie.'
      );

      return;

    }

    // Préparer les données de la candidature

    const candidature = {

      nomCandidat: form.nomCandidat.trim(),

      email: form.email.trim(),

      projetStage: {

        id: selectedOffer.id

      },

      niveauEtudes: {

        id: Number(form.niveauId)

      },

      competences: form.competences.map(c => ({

        id: c.id

      }))

    };

    setSubmitting(true);

    try {

      await axios.post(

        `${API}/candidatures`,

        candidature

      );

      setSuccess(true);
      setFormError('');

    } catch (err) {

      console.error('Erreur candidature :', err);

      setFormError(

        err.response?.data?.message
        || "Impossible d'enregistrer la candidature."

      );

    } finally {

      setSubmitting(false);

    }

  };

  // ==========================================
  // INTERFACE
  // ==========================================

  return (

    <main className="candidate-dashboard">

      {/* SIDEBAR */}

      <aside className="candidate-sidebar">

        <Link
          className="candidate-brand"
          to="/"
          aria-label="DevTec, accueil"
        >

          <span className="candidate-brand-icon">

            <BriefcaseBusiness size={19} />

          </span>

          <span>

            Dev<span>Tec</span>

          </span>

        </Link>

        <p className="candidate-nav-label">

          ESPACE CANDIDAT

        </p>

        <nav className="candidate-nav">

          <a
            className="candidate-nav-link active"
            href="#overview"
          >

            <LayoutDashboard size={19} />

            <span>Tableau de bord</span>

          </a>

          <a
            className="candidate-nav-link"
            href="#offres"
          >

            <BriefcaseBusiness size={19} />

            <span>Catalogue des projets</span>

          </a>

        </nav>

        <div className="candidate-sidebar-bottom">

          <button
            className="candidate-login-link"
            type="button"
            onClick={handleLogout}
          >

            <LogOut size={17} aria-hidden="true" />

            <span>Se déconnecter</span>

          </button>

        </div>

      </aside>

      {/* PAGE PRINCIPALE */}

      <div className="candidate-main">

        <header className="candidate-topbar">

          <div className="candidate-breadcrumb">

            <span>Espace candidat</span>

            <span>/</span>

            <strong>Tableau de bord</strong>

          </div>

          <span className="candidate-topbar-badge">

            PROJETS DE STAGE

          </span>

        </header>

        <div className="candidate-content">

          {/* BIENVENUE */}

          <section
            className="candidate-welcome"
            id="overview"
          >

            <div>

              <p className="candidate-eyebrow">

                VOTRE PROCHAIN DÉFI COMMENCE ICI

              </p>

              <h1>Trouvez votre stage</h1>

              <p className="candidate-intro">

                Découvrez les projets de DevTec et
                candidatez à celui qui vous intéresse.

              </p>

            </div>

            <div className="candidate-open-count">

              <strong>{filteredOffers.length}</strong>

              <span>projets affichés</span>

            </div>

          </section>

          {/* STATISTIQUES */}

          <section className="candidate-summary">

            <article className="candidate-summary-card">

              <span className="candidate-summary-icon">

                <BriefcaseBusiness size={19} />

              </span>

              <div>

                <small>Projets disponibles</small>

                <strong>{offers.length}</strong>

              </div>

            </article>

            <article className="candidate-summary-card">

              <span className="candidate-summary-icon blue">

                <UserRound size={19} />

              </span>

              <div>

                <small>Mentors responsables</small>

                <strong>{totalMentors}</strong>

              </div>

            </article>

            <article className="candidate-summary-card">

              <span className="candidate-summary-icon peach">

                <CheckCircle2 size={19} />

              </span>

              <div>

                <small>Tâches proposées</small>

                <strong>{totalTaches}</strong>

              </div>

            </article>

          </section>

          {/* RECHERCHE ET FILTRE */}

          <section className="candidate-search-panel">

            <label className="candidate-search-field">

              <Search size={18} />

              <input
                type="search"
                placeholder="Projet, compétence ou mentor..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />

            </label>

            <label className="candidate-domain-field">

              <span className="candidate-visually-hidden">

                Niveau d'études

              </span>

              <select
                value={selectedLevel}
                onChange={e =>
                  setSelectedLevel(e.target.value)
                }
              >

                {availableLevels.map(level => (

                  <option
                    key={level}
                    value={level}
                  >

                    {level}

                  </option>

                ))}

              </select>

            </label>

          </section>

          {/* CATALOGUE DES PROJETS */}

          <section
            className="candidate-offers"
            id="offres"
          >

            <div className="candidate-section-heading">

              <div>

                <h2>Catalogue des projets</h2>

                <p>

                  Découvrez les projets dont les
                  candidatures sont ouvertes.

                </p>

              </div>

              <span>

                {filteredOffers.length} résultat(s)

              </span>

            </div>

            {loadingOffers ? (

              <div className="candidate-empty-state">

                <h3>Chargement des projets...</h3>

              </div>

            ) : error ? (

              <div className="candidate-empty-state">

                <p role="alert">{error}</p>

              </div>

            ) : filteredOffers.length === 0 ? (

              <div className="candidate-empty-state">

                <h3>Aucun projet disponible</h3>

                <p>

                  {offers.length === 0

                    ? "Aucun projet n'est ouvert aux candidatures pour le moment."

                    : 'Essayez une autre recherche.'}

                </p>

              </div>

            ) : (

              <div className="candidate-offer-grid">

                {filteredOffers.map(offer => {

                  const isExpanded =
                    expandedOffer === offer.id;

                  return (

                    <article
                      className="candidate-offer-card"
                      key={offer.id}
                    >

                      <div className="candidate-offer-top">

                        <span className="candidate-offer-icon">

                          <BriefcaseBusiness size={19} />

                        </span>

                        <span className="candidate-domain-badge">

                          Projet de stage

                        </span>

                      </div>

                      <div className="candidate-offer-title">

                        <h3>{offer.title}</h3>

                        <p>DevTec</p>

                      </div>

                      {/* INFORMATIONS DU PROJET */}

                      <div className="candidate-offer-meta">

                        <span>

                          <UserRound size={14} />

                          {offer.mentor}

                        </span>

                        <span>

                          <CalendarDays size={14} />

                          Début : {formatDate(offer.startDate)}

                        </span>

                        <span>

                          <Clock3 size={14} />

                          Fin : {formatDate(offer.endDate)}

                        </span>

                      </div>

                      {/* COMPÉTENCES */}

                      <div className="candidate-skills">

                        {offer.skills.length > 0

                          ? offer.skills.map((skill, index) => (

                              <span key={index}>

                                {skill}

                              </span>

                            ))

                          : <span>Compétences non renseignées</span>

                        }

                      </div>

                      {/* DÉTAILS DU PROJET */}

                      {isExpanded && (

                        <div className="candidate-offer-details">

                          <p>

                            {offer.description
                              || 'Aucun objectif renseigné.'}

                          </p>

                          <span>

                            <GraduationCap size={14} />

                            Niveau :{' '}

                            {offer.levels.join(' / ')
                              || 'Non renseigné'}

                          </span>

                          <span>

                            <CalendarDays size={14} />

                            Date limite :{' '}

                            {formatDate(offer.deadline)}

                          </span>

                          {/* TÂCHES */}

                          {offer.tasks.length > 0 && (

                            <div>

                              <strong>

                                Tâches du projet :

                              </strong>

                              <ul>

                                {offer.tasks.map((task, index) => (

                                  <li key={index}>

                                    {task}

                                  </li>

                                ))}

                              </ul>

                            </div>

                          )}

                          <button
                            className="candidate-apply-button"
                            type="button"
                            onClick={() => ouvrirModal(offer)}
                          >

                            Choisir ce projet

                            <ArrowRight size={15} />

                          </button>

                        </div>

                      )}

                      <button
                        className="candidate-details-button"
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() =>
                          setExpandedOffer(
                            isExpanded ? null : offer.id
                          )
                        }
                      >

                        {isExpanded
                          ? 'Réduire'
                          : 'Voir les détails'}

                        <ArrowRight size={15} />

                      </button>

                    </article>

                  );

                })}

              </div>

            )}

          </section>

        </div>

      </div>

      {/* MODAL CANDIDATURE */}

      {selectedOffer && createPortal(

        (

          <div
            className="candidature-modal-overlay"
            onMouseDown={event => {

              if (event.target === event.currentTarget) {

                fermerModal();

              }

            }}
          >

            <section
              className="candidature-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="candidature-modal-title"
            >

              {/* EN-TÊTE MODAL */}

              <div className="candidature-modal-header">

                <div>

                  <span className="candidature-modal-eyebrow">

                    DEVTEC · CANDIDATURE

                  </span>

                  <h2 id="candidature-modal-title">

                    Postuler à ce projet

                  </h2>

                  <p>

                    Complétez votre candidature
                    en quelques étapes.

                  </p>

                </div>

                <button
                  type="button"
                  className="candidature-modal-close"
                  onClick={fermerModal}
                  disabled={submitting || addingSkill}
                  aria-label="Fermer"
                >

                  <X size={20} />

                </button>

              </div>

              {/* CANDIDATURE ENREGISTRÉE */}

              {success ? (

                <div className="candidature-modal-success">

                  <CheckCircle2 size={52} />

                  <h3>Candidature enregistrée !</h3>

                  <p>

                    Votre candidature pour{' '}

                    <strong>{selectedOffer.title}</strong>

                    {' '}a été transmise.

                  </p>

                  <button
                    type="button"
                    onClick={fermerModal}
                  >

                    Terminer

                  </button>

                </div>

              ) : (

                <form
                  className="candidature-modal-form"
                  onSubmit={envoyerCandidature}
                >

                  {/* PROJET SÉLECTIONNÉ */}

                  <div className="candidature-selected-project">

                    <span>

                      <BriefcaseBusiness size={18} />

                      PROJET SÉLECTIONNÉ

                    </span>

                    <h3>{selectedOffer.title}</h3>

                    <p>

                      <UserRound size={15} />

                      Mentor : {selectedOffer.mentor}

                    </p>

                  </div>

                  {/* INFORMATIONS PERSONNELLES */}

                  <div className="candidature-form-section">

                    <h3>

                      <UserRound size={18} />

                      Informations personnelles

                    </h3>

                    <div className="candidature-form-grid">

                      <label>

                        Nom et prénom <b>*</b>

                        <input
                          type="text"
                          value={form.nomCandidat}
                          placeholder="Ex. Ahmed Ben Ali"
                          onChange={e =>
                            setForm(previous => ({

                              ...previous,

                              nomCandidat: e.target.value

                            }))
                          }
                          required
                          maxLength={120}
                        />

                      </label>

                      <label>

                        Adresse email <b>*</b>

                        <input
                          type="email"
                          value={form.email}
                          placeholder="exemple@email.com"
                          onChange={e =>
                            setForm(previous => ({

                              ...previous,

                              email: e.target.value

                            }))
                          }
                          required
                        />

                      </label>

                    </div>

                    {/* NIVEAU D'ÉTUDES */}

                    <label className="candidature-level-field">

                      Niveau d'études <b>*</b>

                      <select
                        value={form.niveauId}
                        onChange={e =>
                          setForm(previous => ({

                            ...previous,

                            niveauId: e.target.value

                          }))
                        }
                        required
                      >

                        <option value="">

                          Sélectionnez votre niveau

                        </option>

                        {niveaux.map(niveau => (

                          <option
                            key={niveau.id}
                            value={niveau.id}
                          >

                            {niveau.niveau}

                          </option>

                        ))}

                      </select>

                    </label>

                  </div>

                  {/* NOUVELLE PARTIE COMPÉTENCES */}

                  <div className="candidature-form-section">

                    <h3>

                      <CheckCircle2 size={18} />

                      Mes compétences

                    </h3>

                    <p className="candidature-section-description">

                      Sélectionnez les compétences que vous
                      maîtrisez ou ajoutez une nouvelle compétence.

                    </p>

                    {/* COMPÉTENCES DEPUIS POSTGRESQL */}

                    <label className="candidature-level-field">

                      Compétences disponibles

                      <select
                        value=""
                        disabled={
                          loadingCompetences
                          || addingSkill
                          || submitting
                        }
                        onChange={e =>
                          selectionnerCompetence(e.target.value)
                        }
                      >

                        <option value="">

                          {loadingCompetences

                            ? 'Chargement des compétences...'

                            : competencesDisponibles.length === 0

                              ? 'Aucune compétence disponible'

                              : 'Sélectionnez une compétence'}

                        </option>

                        {competencesDisponibles.map(competence => (

                          <option
                            key={competence.id}
                            value={competence.id}
                          >

                            {competence.libelle}

                          </option>

                        ))}

                      </select>

                    </label>

                    {competencesError && (

                      <div
                        className="candidature-form-error"
                        role="alert"
                      >

                        {competencesError}

                      </div>

                    )}

                    {/* AJOUTER UNE NOUVELLE COMPÉTENCE */}

                    <p
                      className="candidature-section-description"
                      style={{ marginTop: '16px' }}
                    >

                      Votre compétence ne figure pas dans la liste ?
                      Ajoutez-la ici.

                    </p>

                    <div className="candidature-skill-entry">

                      <input
                        type="text"
                        placeholder="Ex. Python, Laravel, PHP..."
                        value={form.competenceInput}
                        disabled={addingSkill || submitting}
                        onChange={e =>
                          setForm(previous => ({

                            ...previous,

                            competenceInput: e.target.value

                          }))
                        }
                        onKeyDown={e => {

                          if (e.key === 'Enter') {

                            e.preventDefault();

                            ajouterCompetence();

                          }

                        }}
                      />

                      <button
                        type="button"
                        onClick={ajouterCompetence}
                        disabled={
                          addingSkill
                          || submitting
                          || loadingCompetences
                          || Boolean(competencesError)
                          || !form.competenceInput.trim()
                        }
                      >

                        <Plus size={17} />

                        {addingSkill
                          ? 'Ajout en cours...'
                          : 'Ajouter'}

                      </button>

                    </div>

                    {/* COMPÉTENCES SÉLECTIONNÉES */}

                    <div className="candidature-skill-tags">

                      {form.competences.map(competence => (

                        <span
                          className="candidature-skill-tag"
                          key={competence.id}
                        >

                          <Check size={14} />

                          {competence.libelle}

                          <button
                            type="button"
                            disabled={submitting || addingSkill}
                            aria-label={
                              `Retirer ${competence.libelle}`
                            }
                            onClick={() =>
                              supprimerCompetence(competence.id)
                            }
                          >

                            <X size={14} />

                          </button>

                        </span>

                      ))}

                    </div>

                    <small>

                      {form.competences.length}

                      {' '}compétence(s) sélectionnée(s)

                    </small>

                  </div>

                  {/* RÉCAPITULATIF */}

                  <div className="candidature-form-section">

                    <h3>

                      <BriefcaseBusiness size={18} />

                      Récapitulatif du projet

                    </h3>

                    <div className="candidature-project-summary">

                      <p>

                        <strong>Objectif :</strong>

                        {' '}

                        {selectedOffer.description
                          || 'Non renseigné'}

                      </p>

                      <p>

                        <strong>Niveau(x) demandé(s) :</strong>

                        {' '}

                        {selectedOffer.levels.join(' / ')
                          || 'Non renseigné'}

                      </p>

                      <p>

                        <strong>Date limite :</strong>

                        {' '}

                        {formatDate(selectedOffer.deadline)}

                      </p>

                    </div>

                  </div>

                  {/* MESSAGE D'ERREUR */}

                  {formError && (

                    <div
                      className="candidature-form-error"
                      role="alert"
                    >

                      {formError}

                    </div>

                  )}

                  {/* ACTIONS */}

                  <div className="candidature-modal-actions">

                    <button
                      type="button"
                      className="candidature-cancel"
                      onClick={fermerModal}
                      disabled={submitting || addingSkill}
                    >

                      Annuler

                    </button>

                    <button
                      type="submit"
                      className="candidature-submit"
                      disabled={submitting || addingSkill}
                    >

                      <Send size={17} />

                      {submitting

                        ? 'Envoi en cours...'

                        : 'Envoyer ma candidature'}

                    </button>

                  </div>

                </form>

              )}

            </section>

          </div>

        ),

        document.body

      )}

    </main>

  );

}

export default DashbordCandidat;