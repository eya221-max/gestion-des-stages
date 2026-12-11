import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

import {
  ArrowLeft,
  BriefcaseBusiness,
  CheckCircle2,
  ChevronDown,
  Mail,
  Search,
  SlidersHorizontal,
  XCircle,
  Clock3,
  AlertCircle
} from 'lucide-react';

import './candidatures.css';

const API_URL = 'http://localhost:8080/api/candidatures';

function Candidatures() {

  const navigate = useNavigate();

  const [candidatures, setCandidatures] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [levelFilter, setLevelFilter] = useState('Tous');
  const [sortOrder, setSortOrder] = useState('desc');
  const [statusFilter, setStatusFilter] = useState('Tous');

  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState('');

  // Configuration de l'authentification

  const getConfig = () => ({
    headers: {
      Authorization: `Basic ${sessionStorage.getItem('auth')}`
    }
  });

  // Récupérer les candidatures

  const chargerCandidatures = async () => {

    try {

      const res = await axios.get(API_URL, getConfig());

      setCandidatures(res.data);
      setErreur('');

    } catch (error) {

      console.error('Erreur candidatures :', error);

      setErreur(
        'Impossible de charger les candidatures.'
      );

    } finally {

      setLoading(false);
    }
  };

  // Chargement initial et actualisation automatique

  useEffect(() => {

    chargerCandidatures();

    const interval = setInterval(() => {
      chargerCandidatures();
    }, 10000);

    return () => clearInterval(interval);

  }, []);

  // Récupérer les niveaux d'études

  const niveaux = [...new Set(
    candidatures
      .map(c => c.niveauEtudes?.niveau)
      .filter(Boolean)
  )];

  // Vérifier la compatibilité du niveau

  const niveauCompatible = (candidate) => {

    const niveauCandidat = candidate.niveauEtudes?.id;

    const niveauxProjet =
      candidate.projetStage?.niveau || [];

    return niveauCandidat != null &&
      niveauxProjet.some(
        niveau => niveau.id === niveauCandidat
      );
  };

  // Vérifier la date limite

  const dateLimiteDepassee = (candidate) => {

    const dateLimite =
      candidate.projetStage?.dateLimiteCandidature;

    if (!dateLimite) return false;

    const maintenant = new Date();

    const fin = new Date(`${dateLimite}T23:59:59.999`);

    return maintenant > fin;
  };

  // Recherche, filtres et tri

  const filteredCandidates = useMemo(() => {

    return candidatures

      .filter(candidate => {

        const contenu = `
          ${candidate.nomCandidat || ''}
          ${candidate.email || ''}
          ${candidate.projetStage?.titre || ''}
          ${candidate.niveauEtudes?.niveau || ''}
        `.toLowerCase();

        const rechercheOK = contenu.includes(
          searchTerm.toLowerCase()
        );

        const niveauOK =
          levelFilter === 'Tous' ||
          candidate.niveauEtudes?.niveau === levelFilter;

        const statutOK =
          statusFilter === 'Tous' ||
          candidate.statut === statusFilter;

        return rechercheOK && niveauOK && statutOK;

      })

      .sort((a, b) => {

        const difference = sortOrder === 'desc'
          ? (b.score ?? 0) - (a.score ?? 0)
          : (a.score ?? 0) - (b.score ?? 0);

        if (difference !== 0) return difference;

        const dateA = a.dateCandidature || '9999-12-31';
        const dateB = b.dateCandidature || '9999-12-31';

        return dateA.localeCompare(dateB)
          || a.id - b.id;
      });

  }, [
    candidatures,
    searchTerm,
    levelFilter,
    sortOrder,
    statusFilter
  ]);

  // Affichage du statut

  const afficherStatut = (statut) => {

    if (statut === 'ACCEPTEE') return 'Acceptée';

    if (statut === 'REFUSEE') return 'Refusée';

    return 'En attente';
  };

  const classeStatut = (statut) => {

    if (statut === 'ACCEPTEE') return 'accepted';

    if (statut === 'REFUSEE') return 'rejected';

    return 'pending';
  };

  // Statistiques

  const acceptees = candidatures.filter(
    c => c.statut === 'ACCEPTEE'
  ).length;

  const refusees = candidatures.filter(
    c => c.statut === 'REFUSEE'
  ).length;

  return (

    <div className="applications-page">

      {/* EN-TÊTE */}

      <header className="applications-header">

        <div>

          <button
            className="applications-back"
            type="button"
            onClick={() => navigate('/serviceRH')}
            aria-label="Retour au tableau de bord"
          >
            <ArrowLeft size={17} />
          </button>

          <div>

            <p className="applications-eyebrow">
              GESTION DES CANDIDATURES
            </p>

            <h1>Candidatures reçues</h1>

            <p className="applications-subtitle">
              Consultez les profils des candidats,
              leurs scores et les décisions automatiques.
            </p>

          </div>

        </div>

        <span
          className="applications-count"
          aria-live="polite"
        >
          {filteredCandidates.length} dossier(s)
        </span>

      </header>

      {/* STATISTIQUES */}

      <div className="applications-stats">

        {/* Total des candidatures */}

        <div className="application-stat application-stat-total">

          <BriefcaseBusiness size={24} />

          <div>
            <small>Total candidatures</small>
            <strong>{candidatures.length}</strong>
          </div>

        </div>

        {/* Candidatures acceptées */}

        <div className="application-stat application-stat-accepted">

          <CheckCircle2 size={24} />

          <div>
            <small>Acceptées</small>
            <strong>{acceptees}</strong>
          </div>

        </div>

        {/* Candidatures refusées */}

        <div className="application-stat application-stat-rejected">

          <XCircle size={24} />

          <div>
            <small>Refusées</small>
            <strong>{refusees}</strong>
          </div>

        </div>

      </div>

      {/* TRAITEMENT AUTOMATIQUE */}

      <div className="automatic-treatment-info">

        <CheckCircle2 size={19} />

        <span>
          Les candidatures sont traitées automatiquement
          et immédiatement selon le score de compatibilité,
          le niveau d'études et les places disponibles.
          Actualisation toutes les 10 secondes.
        </span>

      </div>

      {/* RECHERCHE ET FILTRES */}

      <div className="applications-toolbar">

        <label className="applications-search">

          <Search size={17} />

          <input
            type="search"
            placeholder="Rechercher un candidat ou projet"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />

        </label>

        {/* Filtre par niveau */}

        <label className="applications-select">

          <SlidersHorizontal size={16} />

          <select
            value={levelFilter}
            onChange={e => setLevelFilter(e.target.value)}
          >

            <option value="Tous">
              Tous les niveaux
            </option>

            {niveaux.map(niveau => (

              <option key={niveau} value={niveau}>
                {niveau}
              </option>

            ))}

          </select>

          <ChevronDown size={15} />

        </label>

        {/* Filtre par statut */}

        <label className="applications-select">

          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >

            <option value="Tous">
              Tous les statuts
            </option>

            <option value="ACCEPTEE">
              Acceptées
            </option>

            <option value="REFUSEE">
              Refusées
            </option>

          </select>

          <ChevronDown size={15} />

        </label>

        {/* Tri */}

        <label className="applications-select sort-select">

          <span>Tri</span>

          <select
            value={sortOrder}
            onChange={e => setSortOrder(e.target.value)}
          >

            <option value="desc">
              Score décroissant
            </option>

            <option value="asc">
              Score croissant
            </option>

          </select>

          <ChevronDown size={15} />

        </label>

      </div>

      {/* ERREUR ET CHARGEMENT */}

      {erreur && (

        <div className="applications-error" role="alert">
          {erreur}
        </div>

      )}

      {loading && (

        <div className="applications-loading" role="status">
          <p>Chargement des candidatures...</p>
        </div>

      )}

      {/* LISTE DES CANDIDATURES */}

      <section
        className="applications-list"
        aria-label="Dossiers de candidature"
      >

        <div className="applications-results-heading">

          <div>

            <h2>Liste des candidats</h2>

            <p>
              Les profils sont classés selon leur score
              de compatibilité.
            </p>

          </div>

          <span>
            {filteredCandidates.length} résultat(s)
          </span>

        </div>

        {filteredCandidates.map((candidate, index) => {

          const score = candidate.score ?? null;

          const compatible = niveauCompatible(candidate);

          const deadlineDepassee =
            dateLimiteDepassee(candidate);

          const competencesCandidat =
            candidate.competences || [];

          const competencesProjet =
            candidate.projetStage?.competences || [];

          const idsCompetences = new Set(
            competencesCandidat.map(
              competence => competence.id
            )
          );

          return (

            <article
              className="candidate-card"
              key={candidate.id}
            >

              {/* CLASSEMENT */}

              <aside
                className={`candidate-rank ${
                  index === 0 &&
                  sortOrder === 'desc' &&
                  score === 100 &&
                  compatible
                    ? 'is-top'
                    : ''
                }`}
              >

                <span>#{index + 1}</span>

                {index === 0 &&
                  sortOrder === 'desc' &&
                  score === 100 &&
                  compatible && (

                    <small>Top match</small>

                )}

              </aside>

              <div className="candidate-main">

                {/* NOM ET STATUT */}

                <header className="candidate-heading">

                  <div className="candidate-identity">

                    <span
                      className="candidate-avatar"
                      aria-hidden="true"
                    >
                      {(candidate.nomCandidat || '?')
                        .trim()
                        .split(/\s+/)
                        .slice(0, 2)
                        .map(part => part[0])
                        .join('')
                        .toUpperCase()}
                    </span>

                    <div className="candidate-identity-copy">

                      <h2>
                        {candidate.nomCandidat ||
                          'Candidat sans nom'}
                      </h2>

                      <span
                        className={`candidate-status ${
                          classeStatut(candidate.statut)
                        }`}
                      >

                        {candidate.statut === 'ACCEPTEE' && (
                          <CheckCircle2 size={14} />
                        )}

                        {candidate.statut === 'REFUSEE' && (
                          <XCircle size={14} />
                        )}

                        {candidate.statut === 'EN_ATTENTE' && (
                          <Clock3 size={14} />
                        )}

                        {afficherStatut(candidate.statut)}

                      </span>

                    </div>

                  </div>

                  {/* PROJET */}

                  <div className="candidate-project">

                    <BriefcaseBusiness size={16} />

                    <span>

                      <small>Projet visé</small>

                      <strong>
                        {candidate.projetStage?.titre ||
                          'Non renseigné'}
                      </strong>

                    </span>

                  </div>

                </header>

                {/* MOTIF DU REFUS */}

                {candidate.statut === 'REFUSEE' && (

                  <div className="candidate-refusal-reason">

                    <AlertCircle size={19} />

                    <div>

                      <strong>Motif du refus</strong>

                      <p>
                        {candidate.motifRefus ||
                          'Motif non enregistré'}
                      </p>

                    </div>

                  </div>

                )}

                {/* INFORMATIONS DU CANDIDAT */}

                <div className="candidate-details">

                  <div className="candidate-contact">

                    <span>

                      <Mail size={15} />

                      {candidate.email || 'Non renseigné'}

                    </span>

                    <small>
                      Candidature du : {
                        candidate.dateCandidature || '—'
                      }
                    </small>

                  </div>

                  {/* Niveau d'études */}

                  <div className="candidate-degree">

                    <small>Niveau d'études</small>

                    <strong>
                      {candidate.niveauEtudes?.niveau ||
                        'Non renseigné'}
                    </strong>

                    <span
                      className={`degree-compatibility ${
                        compatible
                          ? 'compatible'
                          : 'incompatible'
                      }`}
                    >

                      {compatible
                        ? 'Niveau compatible'
                        : 'Niveau incompatible'}

                    </span>

                  </div>

                  {/* Date limite */}

                  <div className="candidate-degree">

                    <small>Date limite</small>

                    <strong>
                      {
                        candidate.projetStage
                          ?.dateLimiteCandidature || '—'
                      }
                    </strong>

                    <span>

                      {!candidate.projetStage
                        ?.dateLimiteCandidature
                        ? 'Non définie'
                        : deadlineDepassee
                          ? 'Candidatures clôturées'
                          : 'Candidatures ouvertes'}

                    </span>

                  </div>

                </div>

                {/* SCORE ET COMPÉTENCES */}

                <footer className="candidate-footer">

                  <div className="candidate-match">

                    <div
                      className="candidate-score-ring"
                      style={{
                        '--score': `${(score ?? 0) * 3.6}deg`
                      }}
                    >

                      <div>

                        <strong>
                          {score !== null
                            ? `${Math.round(score * 100) / 100}%`
                            : '—'}
                        </strong>

                        <small>Score</small>

                      </div>

                    </div>

                    <div className="candidate-score-breakdown">

                      <span>
                        Classement
                        <strong>Rang {index + 1}</strong>
                      </span>

                      {/* COMPÉTENCES DU CANDIDAT */}

                      <h4>Compétences du candidat</h4>

                      <div className="candidate-skills">

                        {competencesCandidat.map(competence => (

                          <span key={competence.id}>

                            <CheckCircle2 size={12} />

                            {competence.libelle ||
                              competence.nom}

                          </span>

                        ))}

                        {competencesCandidat.length === 0 && (

                          <small>
                            Aucune compétence renseignée
                          </small>

                        )}

                      </div>

                      {/* COMPÉTENCES EXIGÉES */}

                      <h4>Compétences exigées par le projet</h4>

                      <div className="candidate-skills">

                        {competencesProjet.map(cp => {

                          const possedee =
                            idsCompetences.has(
                              cp.competence?.id
                            );

                          return (

                            <span
                              key={cp.id}
                              className={
                                possedee
                                  ? 'skill-matched'
                                  : 'skill-missing'
                              }
                            >

                              {possedee
                                ? <CheckCircle2 size={13} />
                                : <XCircle size={13} />
                              }

                              {cp.competence?.libelle ||
                                cp.competence?.nom ||
                                'Compétence inconnue'}

                              {cp.poids != null && (

                                <small>
                                  {' '}({cp.poids})
                                </small>

                              )}

                            </span>

                          );

                        })}

                        {competencesProjet.length === 0 && (

                          <small>
                            Aucune compétence exigée disponible
                          </small>

                        )}

                      </div>

                      {/* NIVEAUX EXIGÉS */}

                      <h4>Niveaux d'études souhaités</h4>

                      <div className="candidate-skills">

                        {(candidate.projetStage?.niveau || [])
                          .map(niveau => (

                            <span key={niveau.id}>
                              {niveau.niveau}
                            </span>

                          ))}

                      </div>

                    </div>

                  </div>

                </footer>

              </div>

            </article>

          );

        })}

        {/* AUCUNE CANDIDATURE */}

        {!loading &&
          !erreur &&
          filteredCandidates.length === 0 && (

            <div className="applications-empty">

              <h3>Aucune candidature trouvée</h3>

              <p>
                Aucun dossier ne correspond à votre recherche.
              </p>

            </div>

        )}

      </section>

    </div>

  );
}

export default Candidatures;