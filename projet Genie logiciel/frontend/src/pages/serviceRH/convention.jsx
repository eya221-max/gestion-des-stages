import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import {
  ArrowLeft,
  FileCheck2,
  Printer,
  Search,
  Eye,
  X,
} from 'lucide-react'

import './convention.css'

function Convention() {

  const navigate = useNavigate()

  const [conventions, setConventions] = useState([])
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [printRequested, setPrintRequested] = useState(false)

  // Récupérer les conventions

  useEffect(() => {

    axios.get('http://localhost:8080/api/conventions', {
      headers: {
        Authorization: `Basic ${sessionStorage.getItem('auth')}`
      }
    })
      .then(res => setConventions(res.data))
      .catch(error =>
        console.log(
          'Erreur conventions :',
          error.response?.status
        )
      )

  }, [])

  // Affichage des dates

  const formatDate = (date) => {

    if (!date) return '—'

    return new Date(`${date}T00:00:00`)
      .toLocaleDateString('fr-FR')
  }

  // Voir la convention

  const voirConvention = (item) => {

    setPrintRequested(false)
    setSelected(item)

  }

  // Imprimer directement depuis le tableau

  const imprimerConvention = (item) => {

    setSelected(item)
    setPrintRequested(true)

  }

  // Imprimer après affichage du document

  useEffect(() => {

    if (!selected || !printRequested) return

    const timer = setTimeout(() => {

      window.print()
      setPrintRequested(false)

    }, 300)

    return () => clearTimeout(timer)

  }, [selected, printRequested])

  const printConvention = () => window.print()

  // Fermer la convention

  const fermerConvention = () => {

    setPrintRequested(false)
    setSelected(null)

  }

  useEffect(() => {

    if (!selected) return undefined

    const closeOnEscape = (event) => {

      if (event.key === 'Escape') {

        setPrintRequested(false)
        setSelected(null)

      }

    }

    document.addEventListener('keydown', closeOnEscape)

    const previousOverflow = document.body.style.overflow

    document.body.style.overflow = 'hidden'

    return () => {

      document.removeEventListener(
        'keydown',
        closeOnEscape
      )

      document.body.style.overflow = previousOverflow

    }

  }, [selected])

  // Recherche

  const filtered = useMemo(() => {

    return conventions.filter((item) => {

      const content = `
        ${item.numero || ''}
        ${item.candidature?.nomCandidat || ''}
        ${item.candidature?.projetStage?.titre || ''}
      `.toLowerCase()

      return content.includes(
        search.trim().toLowerCase()
      )

    })

  }, [conventions, search])

  return (

    <div className="conventions-page">

      {/* HEADER */}

      <header className="conventions-header">

        <div className="conventions-heading">

          <button
            type="button"
            className="conventions-back"
            aria-label="Retour"
            onClick={() => navigate('/serviceRH')}
          >
            <ArrowLeft size={19} />
          </button>

          <div>

            <p className="conventions-eyebrow">
              GESTION DES CONVENTIONS
            </p>

            <h1>Conventions de stage</h1>

            <p className="conventions-subtitle">
              Consultez et imprimez les conventions des
              stagiaires acceptés.
            </p>

          </div>

        </div>

        <span className="conventions-total">
          {conventions.length} conventions
        </span>

      </header>

      {/* STATISTIQUES */}

      <section
        className="conventions-summary"
        aria-label="Résumé"
      >

        <article>

          <span className="summary-icon">
            <FileCheck2 size={25} />
          </span>

          <div>

            <small>
              Total des conventions générées
            </small>

            <strong>
              {conventions.length}
            </strong>

          </div>

        </article>

      </section>

      {/* TABLEAU */}

      <section className="conventions-card">

        <div className="conventions-toolbar">

          <div className="conventions-list-heading">

            <h2>Liste des conventions</h2>

            <p>
              Retrouvez les conventions de stage générées.
            </p>

          </div>

          <label className="conventions-search">

            <Search size={18} />

            <input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              type="search"
              placeholder="Rechercher une convention..."
            />

            {search && (

              <button
                type="button"
                aria-label="Effacer la recherche"
                onClick={() => setSearch('')}
              >
                <X size={14} />
              </button>

            )}

          </label>

        </div>

        <div className="conventions-table-wrap">

          <table className="conventions-table">

            <thead>

              <tr>

                <th>N° Convention</th>
                <th>Stagiaire</th>
                <th>Projet de stage</th>
                <th>Mentor</th>
                <th>Période de stage</th>
                <th>Date de création</th>
                <th>Actions</th>

              </tr>

            </thead>

            <tbody>

              {filtered.map((item) => (

                <tr key={item.id}>

                  {/* Numéro */}

                  <td>

                    <button
                      type="button"
                      className="convention-number"
                      onClick={() => voirConvention(item)}
                    >
                      {item.numero}
                    </button>

                  </td>

                  {/* Stagiaire */}

                  <td>

                    <div className="convention-intern">

                      <span>
                        {item.candidature?.nomCandidat
                          ?.charAt(0).toUpperCase() || '?'}
                      </span>

                      <div>

                        <strong>
                          {item.candidature?.nomCandidat
                            || 'Non renseigné'}
                        </strong>

                      </div>

                    </div>

                  </td>

                  {/* Projet */}

                  <td>

                    <span className="convention-project">

                      {item.candidature?.projetStage?.titre
                        || 'Non renseigné'}

                    </span>

                  </td>

                  {/* Mentor */}

                  <td>

                    <span className="convention-mentor">

                      {item.candidature?.projetStage?.mentor?.nom
                        || item.candidature?.projetStage?.mentor
                          ?.compte?.login
                        || 'Non renseigné'}

                    </span>

                  </td>

                  {/* Période */}

                  <td>

                    <div className="convention-period">

                      <span>

                        Du {formatDate(
                          item.candidature?.projetStage?.dateDebut
                        )}

                      </span>

                      <span>

                        Au {formatDate(
                          item.candidature?.projetStage?.dateFin
                        )}

                      </span>

                    </div>

                  </td>

                  {/* Date de création */}

                  <td>

                    <span className="convention-date">

                      {formatDate(item.dateCreation)}

                    </span>

                  </td>

                  {/* Actions */}

                  <td>

                    <div className="convention-actions">

                      <button
                        type="button"
                        className="convention-view-button"
                        onClick={() => voirConvention(item)}
                      >

                        <Eye size={15} />
                        Voir

                      </button>

                      <button
                        type="button"
                        className="open-print-button"
                        onClick={() => imprimerConvention(item)}
                      >

                        <Printer size={15} />
                        Imprimer

                      </button>

                    </div>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

          {filtered.length === 0 && (

            <div className="conventions-empty">

              <FileCheck2 size={32} />

              <h3>Aucune convention trouvée</h3>

              <p>

                {search
                  ? 'Aucune convention ne correspond à votre recherche.'
                  : 'Les conventions générées apparaîtront ici.'}

              </p>

            </div>

          )}

        </div>

        <div className="conventions-table-footer">

          {filtered.length} convention(s)

        </div>

      </section>

      {/* MODAL DE PRÉVISUALISATION */}

      {selected && (

        <div
          className="convention-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {

            if (event.target === event.currentTarget) {

              fermerConvention()

            }

          }}
        >

          <section
            className="convention-document-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="document-title"
          >

            <header className="document-toolbar no-print">

              <div>

                <span className="document-icon">
                  <FileCheck2 size={20} />
                </span>

                <div>

                  <p>Convention officielle</p>

                  <h2 id="document-title">

                    Convention N° {selected.numero}

                  </h2>

                </div>

              </div>

              <div>

                <button
                  type="button"
                  className="document-print"
                  onClick={printConvention}
                >

                  <Printer size={16} />
                  Imprimer / PDF

                </button>

                <button
                  type="button"
                  className="document-close"
                  aria-label="Fermer"
                  onClick={fermerConvention}
                >

                  <X size={18} />

                </button>

              </div>

            </header>

            {/* DOCUMENT */}

            <div className="convention-document printable-convention">

              {/* En-tête de la convention */}

              <div className="document-brand">

                <div>

                  <strong>
                    DevTec <span>SARL</span>
                  </strong>

                  <small>
                    Solutions Technologiques & Ingénierie Logicielle
                  </small>

                </div>

                <div className="document-reference">

                  <small>CONVENTION N°</small>

                  <strong>{selected.numero}</strong>

                </div>

              </div>

              <h2>Convention de Stage</h2>

              <p className="document-subtitle">

                Établie conformément aux règles internes
                de gestion des stages

              </p>

              {/* 1. Informations générales */}

              <section>

                <h3>1. Informations générales</h3>

                <div className="document-grid">

                  <div>

                    <small>Stagiaire</small>

                    <strong>

                      {selected.candidature?.nomCandidat
                        || 'Non renseigné'}

                    </strong>

                    <p>

                      {selected.candidature?.email
                        || 'Non renseigné'}

                    </p>

                  </div>

                  <div>

                    <small>Entreprise d’accueil</small>

                    <strong>DevTec SARL</strong>

                    <p>
                      123 Rue de l’Innovation, 3000 Sfax
                    </p>

                  </div>

                </div>

              </section>

              {/* 2. Projet et période */}

              <section>

                <h3>2. Projet et période de stage</h3>

                <div className="document-grid">

                  <div>

                    <small>Projet</small>

                    <strong>

                      {selected.candidature?.projetStage?.titre
                        || 'Non renseigné'}

                    </strong>

                  </div>

                  <div>

                    <small>Période</small>

                    <strong>

                      Du {formatDate(
                        selected.candidature?.projetStage?.dateDebut
                      )}

                      {' '}au{' '}

                      {formatDate(
                        selected.candidature?.projetStage?.dateFin
                      )}

                    </strong>

                  </div>

                </div>

              </section>

              {/* 3. Encadrement */}

              <section>

                <h3>3. Encadrement</h3>

                <p>

                  <strong>Mentor désigné : </strong>

                  {selected.candidature?.projetStage?.mentor?.nom
                    || selected.candidature?.projetStage?.mentor
                      ?.compte?.login
                    || 'Non renseigné'}

                  <br />

                  <strong>Spécialité : </strong>

                  {selected.candidature?.projetStage?.mentor?.specialite
                    || 'Non renseignée'}

                  <br />

                  Le mentor assure l’encadrement et le suivi
                  du stagiaire pendant toute la durée du stage.

                </p>

              </section>

              {/* 4. Conditions de travail */}

              <section>

                <h3>4. Conditions de travail</h3>

                <p>

                  Le stage se déroule dans les locaux de
                  DevTec SARL, du lundi au vendredi,
                  de 9h à 17h.

                </p>

              </section>

              {/* 5. Obligations du stagiaire */}

              <section>

                <h3>5. Obligations du stagiaire</h3>

                <p>

                  Le stagiaire s’engage à réaliser les tâches
                  confiées par son mentor, à respecter les
                  horaires de travail ainsi que le règlement
                  intérieur de l’entreprise.

                </p>

              </section>

              {/* 6. Obligations de l'entreprise */}

              <section>

                <h3>6. Obligations de l’entreprise</h3>

                <p>

                  DevTec s’engage à assurer l’encadrement,
                  la formation et le suivi du stagiaire,
                  ainsi qu’à réaliser des évaluations
                  hebdomadaires et une évaluation finale.

                </p>

              </section>

              {/* 7. Confidentialité */}

              <section>

                <h3>7. Confidentialité</h3>

                <p className="confidentiality">

                  Le stagiaire s’engage à respecter la
                  confidentialité des informations, documents,
                  codes sources et données de DevTec.

                </p>

              </section>

              {/* Date de création */}

              <div className="document-creation-date">

                <strong>

                  Fait à Sfax, le {formatDate(
                    selected.dateCreation
                  )}

                </strong>

              </div>

              {/* Signatures */}

              <div className="document-signatures">

                <div>

                  <strong>Stagiaire</strong>

                  <span>Signature</span>

                </div>

                <div>

                  <strong>Mentor</strong>

                  <span>Signature</span>

                </div>

                <div>

                  <strong>Directeur Général</strong>

                  <span>Signature & Cachet</span>

                </div>

              </div>

            </div>

          </section>

        </div>

      )}

    </div>

  )

}

export default Convention