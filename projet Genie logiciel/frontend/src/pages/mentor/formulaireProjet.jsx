import React, { useState, useEffect } from 'react'
import axios from 'axios'
import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Plus,
  Send,
  Target,
  X,
  Trash2,
  ListChecks,
  PencilLine,
} from 'lucide-react'

import { Link, useNavigate } from 'react-router-dom'
import './formulaireProjet.css'

const API = 'http://localhost:8080/api'

const NIVEAUX = [
  {
    label: 'Licence',
    aliases: ['licence'],
  },
  {
    label: 'Mastère',
    aliases: ['master', 'mastere'],
  },
  {
    label: 'Ingénieur',
    aliases: ['ingenieur', 'ingenierie'],
  },
]

function FormulaireProjet() {

  const navigate = useNavigate()

  // INFORMATIONS DU PROJET

  const [projectName, setProjectName] = useState('')
  const [duration, setDuration] = useState('')
  const [nombrePlaces, setNombrePlaces] = useState('')
  const [description, setDescription] = useState('')
  const [dateDebut, setDateDebut] = useState('')
  const [session, setSession] = useState('janvier')

  // NIVEAUX D'ÉTUDES

  const [studyLevels, setStudyLevels] = useState(
    NIVEAUX.map(niveau => ({
      id: null,
      niveau: niveau.label,
    }))
  )

  const [selectedLevels, setSelectedLevels] = useState([])
  const [loadingLevels, setLoadingLevels] = useState(true)
  const [levelError, setLevelError] = useState('')

  // COMPÉTENCES

  const [selectedSkills, setSelectedSkills] = useState([])
  const [skillInput, setSkillInput] = useState('')
  const [existingSkills, setExistingSkills] = useState([])
  const [selectedSkill, setSelectedSkill] = useState('')
  const [skillMode, setSkillMode] = useState('existing')
  const [loadingSkills, setLoadingSkills] = useState(true)
  const [skillError, setSkillError] = useState('')
  const [skillMessage, setSkillMessage] = useState('')

  // OBJECTIFS

  const [objectives, setObjectives] = useState([''])

  // TÂCHES

  const [tasks, setTasks] = useState([])
  const [existingTasks, setExistingTasks] = useState([])
  const [selectedTask, setSelectedTask] = useState('')
  const [taskInput, setTaskInput] = useState('')
  const [taskMode, setTaskMode] = useState('existing')
  const [loadingTasks, setLoadingTasks] = useState(true)
  const [taskError, setTaskError] = useState('')
  const [taskMessage, setTaskMessage] = useState('')

  // FORMULAIRE

  const [formMessage, setFormMessage] = useState('')
  const [saving, setSaving] = useState(false)

  // AUTHENTIFICATION

  const getConfig = () => ({
    headers: {
      Authorization: `Basic ${sessionStorage.getItem('auth')}`,
      'Content-Type': 'application/json',
    },
  })

  // ==========================================
  // RÉCUPÉRATION DES NIVEAUX
  // ==========================================

  const normaliser = (texte) =>
    String(texte || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .toLowerCase()

  const fetchLevels = async () => {

    try {

      setLoadingLevels(true)
      setLevelError('')

      const response = await axios.get(
        `${API}/niveaux`,
        getConfig()
      )

      if (!Array.isArray(response.data)) {
        throw new Error('Format de réponse incorrect')
      }

      const niveauxDisponibles = NIVEAUX.map(choix => {

        const correspondances = response.data.filter(
          item =>
            item.id != null &&
            choix.aliases.includes(
              normaliser(item.niveau)
            )
        )

        return {
          id: correspondances.length === 1
            ? correspondances[0].id
            : null,

          niveau: choix.label,
        }

      })

      setStudyLevels(niveauxDisponibles)

      setSelectedLevels(previous =>
        previous.filter(id =>
          niveauxDisponibles.some(
            niveau => niveau.id === id
          )
        )
      )

    } catch (error) {

      console.error(
        'Erreur récupération des niveaux :',
        error
      )

      setStudyLevels(
        NIVEAUX.map(niveau => ({
          id: null,
          niveau: niveau.label,
        }))
      )

      setSelectedLevels([])

      setLevelError(
        'Impossible de charger les niveaux d’études.'
      )

    } finally {

      setLoadingLevels(false)

    }
  }

  // ==========================================
  // RÉCUPÉRATION DES COMPÉTENCES
  // ==========================================

  const fetchSkills = async () => {

    try {

      setLoadingSkills(true)
      setSkillError('')

      const response = await axios.get(
        `${API}/competences`,
        getConfig()
      )

      if (!Array.isArray(response.data)) {
        throw new Error('Format de réponse incorrect')
      }

      const uniqueSkills = response.data.filter(
        (skill, index, array) =>
          skill.id != null &&
          typeof skill.libelle === 'string' &&
          skill.libelle.trim() &&
          index === array.findIndex(
            item =>
              typeof item.libelle === 'string' &&
              item.libelle.trim().toLowerCase() ===
              skill.libelle.trim().toLowerCase()
          )
      )

      setExistingSkills(uniqueSkills)

    } catch (error) {

      console.error(
        'Erreur récupération des compétences :',
        error
      )

      setSkillError(
        'Impossible de charger les compétences.'
      )

    } finally {

      setLoadingSkills(false)

    }
  }

  // ==========================================
  // RÉCUPÉRATION DES TÂCHES
  // ==========================================

  const fetchTasks = async () => {

    try {

      setLoadingTasks(true)
      setTaskError('')

      const response = await axios.get(
        `${API}/taches`,
        getConfig()
      )

      if (!Array.isArray(response.data)) {
        throw new Error('Format de réponse incorrect')
      }

      const uniqueTasks = response.data.filter(
        (task, index, array) =>
          task.id != null &&
          typeof task.libelle === 'string' &&
          task.libelle.trim() &&
          index === array.findIndex(
            item =>
              typeof item.libelle === 'string' &&
              item.libelle.trim().toLowerCase() ===
              task.libelle.trim().toLowerCase()
          )
      )

      setExistingTasks(uniqueTasks)

    } catch (error) {

      console.error(
        'Erreur récupération des tâches :',
        error
      )

      setTaskError(
        'Impossible de charger les tâches.'
      )

    } finally {

      setLoadingTasks(false)

    }
  }

  // CHARGEMENT INITIAL

  useEffect(() => {

    fetchLevels()
    fetchSkills()
    fetchTasks()

  }, [])

  // ==========================================
  // GESTION DES NIVEAUX
  // ==========================================

  const toggleSelection = (
    value,
    selection,
    setSelection
  ) => {

    setSelection(
      selection.includes(value)
        ? selection.filter(item => item !== value)
        : [...selection, value]
    )
  }

  // ==========================================
  // GESTION DES COMPÉTENCES
  // ==========================================

  const changeSkillMode = (mode) => {

    setSkillMode(mode)
    setSelectedSkill('')
    setSkillInput('')
    setSkillMessage('')
  }

  const addSkill = () => {

    let competence = null

    if (skillMode === 'existing') {

      competence = existingSkills.find(
        item => String(item.id) === selectedSkill
      )

      if (!competence) return

    } else {

      const libelle = skillInput.trim()

      if (!libelle) return

      const existing = existingSkills.find(
        item =>
          item.libelle.trim().toLowerCase() ===
          libelle.toLowerCase()
      )

      competence = existing || {
        id: null,
        libelle: libelle,
      }
    }

    const exists = selectedSkills.some(
      item =>
        item.libelle.trim().toLowerCase() ===
        competence.libelle.trim().toLowerCase()
    )

    if (exists) {

      setSkillMessage(
        'Cette compétence est déjà ajoutée.'
      )

      return
    }

    setSelectedSkills(previous => [
      ...previous,
      {
        id: competence.id,
        libelle: competence.libelle.trim(),
        poids: 1,
      },
    ])

    setSelectedSkill('')
    setSkillInput('')
    setSkillMessage('')
    setFormMessage('')
  }

  // MODIFIER LE POIDS

  const updateSkillWeight = (index, value) => {

    setSelectedSkills(previous =>
      previous.map((skill, itemIndex) =>
        itemIndex === index
          ? {
              ...skill,
              poids: value,
            }
          : skill
      )
    )
  }

  // SUPPRIMER UNE COMPÉTENCE

  const removeSkill = (index) => {

    setSelectedSkills(previous =>
      previous.filter(
        (_, itemIndex) => itemIndex !== index
      )
    )

    setSkillMessage('')
  }

  // ==========================================
  // GESTION DES TÂCHES
  // ==========================================

  const changeTaskMode = (mode) => {

    setTaskMode(mode)
    setSelectedTask('')
    setTaskInput('')
    setTaskMessage('')
  }

  const addTask = () => {

    let libelle = ''

    if (taskMode === 'existing') {

      const task = existingTasks.find(
        item => String(item.id) === selectedTask
      )

      if (!task) return

      libelle = task.libelle.trim()

    } else {

      libelle = taskInput.trim()

    }

    if (!libelle) return

    const exists = tasks.some(
      item =>
        item.toLowerCase() === libelle.toLowerCase()
    )

    if (exists) {

      setTaskMessage(
        'Cette tâche est déjà ajoutée.'
      )

      return
    }

    setTasks(previous => [...previous, libelle])

    setSelectedTask('')
    setTaskInput('')
    setTaskMessage('')
    setFormMessage('')
  }

  const removeTask = (index) => {

    setTasks(previous =>
      previous.filter(
        (_, itemIndex) => itemIndex !== index
      )
    )

    setTaskMessage('')
  }

  // ==========================================
  // GESTION DES OBJECTIFS
  // ==========================================

  const updateItem = (
    items,
    setItems,
    index,
    value
  ) => {

    setItems(
      items.map((item, itemIndex) =>
        itemIndex === index ? value : item
      )
    )
  }

  const removeItem = (
    items,
    setItems,
    index
  ) => {

    if (items.length > 1) {

      setItems(
        items.filter(
          (_, itemIndex) => itemIndex !== index
        )
      )
    }
  }

  // ==========================================
  // CALCUL DE LA DATE DE FIN
  // ==========================================

  const calculerDateFin = (debut, mois) => {

    if (!debut || !mois) return ''

    const [year, month, day] =
      debut.split('-').map(Number)

    const date = new Date(
      year,
      month - 1,
      1
    )

    date.setMonth(
      date.getMonth() + Number(mois)
    )

    const dernierJour = new Date(
      date.getFullYear(),
      date.getMonth() + 1,
      0
    ).getDate()

    date.setDate(
      Math.min(day, dernierJour)
    )

    const annee = date.getFullYear()

    const moisFin = String(
      date.getMonth() + 1
    ).padStart(2, '0')

    const jour = String(
      date.getDate()
    ).padStart(2, '0')

    return `${annee}-${moisFin}-${jour}`
  }

  const dateFin = calculerDateFin(
    dateDebut,
    duration
  )

  // ==========================================
  // ENREGISTREMENT DU PROJET
  // ==========================================

  const handleSubmit = async (event) => {

    event.preventDefault()

    if (saving || loadingLevels) return

    setFormMessage('')

    if (!sessionStorage.getItem('auth')) {

      setFormMessage(
        'Veuillez vous reconnecter.'
      )

      return
    }

    if (!projectName.trim()) {

      setFormMessage(
        'Le nom du projet est obligatoire.'
      )

      return
    }

    if (
      !Number.isInteger(Number(duration)) ||
      Number(duration) < 1 ||
      Number(duration) > 24
    ) {

      setFormMessage(
        'La durée doit être comprise entre 1 et 24 mois.'
      )

      return
    }

    // VALIDATION DU NOMBRE DE PLACES

    if (
      !Number.isInteger(Number(nombrePlaces)) ||
      Number(nombrePlaces) < 1 ||
      Number(nombrePlaces) > 2147483647
    ) {

      setFormMessage(
        'Le nombre de places doit être un entier positif valide.'
      )

      return
    }

    if (!dateDebut || !dateFin) {

      setFormMessage(
        'Veuillez renseigner la date de début.'
      )

      return
    }

    const moisDebut = Number(
      dateDebut.split('-')[1]
    )

    if (
      (session === 'janvier' && moisDebut !== 1) ||
      (session === 'juin' && moisDebut !== 6)
    ) {

      setFormMessage(
        'La date de début doit correspondre à la session sélectionnée.'
      )

      return
    }

    const objectifsValides = objectives
      .map(objective => objective.trim())
      .filter(Boolean)

    if (!selectedLevels.length) {

      setFormMessage(
        'Sélectionnez au moins un niveau d’études.'
      )

      return
    }

    if (
      selectedLevels.some(id =>
        !studyLevels.some(
          niveau => niveau.id !== null &&
          niveau.id === id
        )
      )
    ) {

      setFormMessage(
        'Un niveau sélectionné est indisponible.'
      )

      return
    }

    if (
      !selectedSkills.length ||
      !objectifsValides.length ||
      !tasks.length
    ) {

      setFormMessage(
        'Complétez les compétences, au moins un objectif et une tâche.'
      )

      return
    }

    if (
      skillInput.trim() ||
      selectedSkill ||
      taskInput.trim() ||
      selectedTask
    ) {

      setFormMessage(
        'Veuillez ajouter les compétences ou les tâches en cours de saisie.'
      )

      return
    }

    const poidsInvalides = selectedSkills.some(
      skill =>
        !Number.isFinite(Number(skill.poids)) ||
        Number(skill.poids) <= 0
    )

    if (poidsInvalides) {

      setFormMessage(
        'Tous les poids doivent être strictement positifs.'
      )

      return
    }

    const objectifsTexte =
      objectifsValides.join('\n')

    if (objectifsTexte.length > 2000) {

      setFormMessage(
        'Les objectifs ne doivent pas dépasser 2000 caractères.'
      )

      return
    }

    // DONNÉES ENVOYÉES AU BACKEND

    const nouveauProjet = {

      titre: projectName.trim(),

      description: description.trim() || null,

      nombrePlaces: Number(nombrePlaces),

      dateDebut: dateDebut,

      dateFin: dateFin,

      objectis: objectifsTexte,

      niveau: selectedLevels.map(id => ({
        id: Number(id),
      })),

      competences: selectedSkills.map(skill => ({

        poids: Number(skill.poids),

        competence: skill.id != null
          ? {
              id: Number(skill.id),
            }
          : {
              libelle: skill.libelle.trim(),
            },

      })),

      taches: tasks.map(task => ({
        libelle: task.trim(),
      })),

    }

    try {

      setSaving(true)

      await axios.post(
        `${API}/projets`,
        nouveauProjet,
        getConfig()
      )

      navigate('/mentor/projets', {
        replace: true,
        state: {
          message: 'Projet enregistré avec succès.',
        },
      })

    } catch (error) {

      console.error(
        'Erreur enregistrement du projet :',
        error
      )

      const status = error.response?.status

      const message =
        error.response?.data?.message

      if (status === 401) {

        setFormMessage(
          'Session expirée. Veuillez vous reconnecter.'
        )

      } else if (status === 403) {

        setFormMessage(
          'Vous n’avez pas l’autorisation de créer un projet.'
        )

      } else {

        setFormMessage(
          typeof message === 'string'
            ? message
            : 'Impossible d’enregistrer le projet. Vérifiez les données et le serveur.'
        )
      }

    } finally {

      setSaving(false)

    }
  }

  // ==========================================
  // INTERFACE
  // ==========================================

  return (

    <div className="mentor-project-form-page">

      <Link
        className="mentor-project-form-back"
        to="/mentor/projets"
      >
        <ArrowLeft size={16} />
        Retour aux projets
      </Link>

      <section className="mentor-project-form-hero">

        <div className="mentor-project-form-hero-icon">
          <ClipboardList size={23} />
        </div>

        <div>

          <span>ANNEXE 1 · NOUVELLE FICHE</span>

          <h1>Formulaire de description de projet</h1>

          <p>
            Définissez un cadre clair pour le stage
            et les compétences à développer.
          </p>

        </div>

        <div className="mentor-project-form-step">

          <span>01</span>
          <i />
          <span>03</span>

          <small>Informations projet</small>

        </div>

      </section>

      <form
        className="mentor-project-form"
        onSubmit={handleSubmit}
      >

        {/* INFORMATIONS DU PROJET */}

        <section className="mentor-project-form-section">

          <div className="mentor-project-form-section-heading">

            <span className="mentor-project-form-section-icon">
              <BriefcaseBusiness size={17} />
            </span>

            <div>

              <h2>Informations du projet</h2>

              <p>
                Présentez le sujet et son contexte.
              </p>

            </div>

            <span className="mentor-project-form-required-note">
              <b>*</b> Champs obligatoires
            </span>

          </div>

          <div className="mentor-project-form-fields">

            {/* NOM DU PROJET */}

            <label className="mentor-project-form-field mentor-project-form-field-wide">

              <span>Nom du projet <b>*</b></span>

              <input
                type="text"
                value={projectName}
                onChange={event =>
                  setProjectName(event.target.value)
                }
                placeholder="Ex. Développement d’une application mobile"
                required
                maxLength={100}
              />

            </label>

            {/* DURÉE ESTIMÉE */}

            <label className="mentor-project-form-field">

              <span>Durée estimée <b>*</b></span>

              <span className="mentor-project-form-input-with-unit">

                <input
                  type="number"
                  value={duration}
                  onChange={event =>
                    setDuration(event.target.value)
                  }
                  placeholder="Ex. 3"
                  min="1"
                  max="24"
                  step="1"
                  required
                />

                <span>mois</span>

              </span>

            </label>

            {/* NOMBRE DE PLACES */}

            <label className="mentor-project-form-field">

              <span>Nombre de places <b>*</b></span>

              <span className="mentor-project-form-input-with-unit">

                <input
                  type="number"
                  value={nombrePlaces}
                  onChange={event => {
                    setNombrePlaces(event.target.value)
                    setFormMessage('')
                  }}
                  placeholder="Ex. 2"
                  min="1"
                  max="2147483647"
                  step="1"
                  required
                />

                <span>stagiaires</span>

              </span>

            </label>

            {/* DATE DE DÉBUT */}

            <label className="mentor-project-form-field">

              <span>Date de début <b>*</b></span>

              <input
                type="date"
                value={dateDebut}
                onChange={event =>
                  setDateDebut(event.target.value)
                }
                required
              />

            </label>

            {/* DATE DE FIN */}

            <label className="mentor-project-form-field">

              <span>Date de fin estimée</span>

              <input
                type="date"
                value={dateFin}
                readOnly
                style={{
                  backgroundColor: '#f3f6f3',
                  cursor: 'default',
                }}
              />

            </label>

            {/* DESCRIPTION FACULTATIVE */}

            <label className="mentor-project-form-field mentor-project-form-field-wide">

              <span>

                Description du projet

                <small
                  style={{
                    color: '#829087',
                    fontWeight: '400',
                    marginLeft: '8px',
                  }}
                >
                  (Optionnel)
                </small>

              </span>

              <textarea
                value={description}
                onChange={event =>
                  setDescription(event.target.value)
                }
                placeholder="Décrivez le contexte, le sujet et les fonctionnalités principales du projet..."
                rows={5}
                maxLength={2000}
                style={{
                  width: '100%',
                  minHeight: '130px',
                  boxSizing: 'border-box',
                  padding: '14px 16px',
                  border: '1px solid #dce6dd',
                  borderRadius: '12px',
                  backgroundColor: '#ffffff',
                  color: '#26382c',
                  fontFamily: 'inherit',
                  fontSize: '14px',
                  lineHeight: '1.6',
                  resize: 'vertical',
                }}
              />

              <small
                style={{
                  textAlign: 'right',
                  color: '#829087',
                  fontSize: '12px',
                }}
              >
                {description.length} / 2000 caractères
              </small>

            </label>

          </div>

          {/* SESSION DE STAGE */}

          <fieldset className="mentor-project-form-choice-group mentor-project-form-session">

            <legend>
              <CalendarDays size={15} />
              Session de stage <b>*</b>
            </legend>

            <div className="mentor-project-form-choice-cards">

              <label
                className={
                  session === 'janvier'
                    ? 'selected'
                    : ''
                }
              >

                <input
                  type="radio"
                  name="session"
                  value="janvier"
                  checked={session === 'janvier'}
                  onChange={() =>
                    setSession('janvier')
                  }
                />

                <span className="mentor-project-form-radio" />

                <span>

                  <strong>Session Janvier</strong>

                  <small>
                    Début du stage · Janvier
                  </small>

                </span>

                <CalendarDays size={18} />

              </label>

              <label
                className={
                  session === 'juin'
                    ? 'selected'
                    : ''
                }
              >

                <input
                  type="radio"
                  name="session"
                  value="juin"
                  checked={session === 'juin'}
                  onChange={() =>
                    setSession('juin')
                  }
                />

                <span className="mentor-project-form-radio" />

                <span>

                  <strong>Session Juin</strong>

                  <small>
                    Début du stage · Juin
                  </small>

                </span>

                <CalendarDays size={18} />

              </label>

            </div>

          </fieldset>

          {/* NIVEAUX D'ÉTUDES */}

          <fieldset className="mentor-project-form-choice-group mentor-project-form-levels">

            <legend>
              Niveaux d’études souhaités <b>*</b>
            </legend>

            {loadingLevels && (
              <p>Chargement des niveaux...</p>
            )}

            {levelError && (

              <div className="project-task-error">

                <span>{levelError}</span>

                <button
                  type="button"
                  onClick={fetchLevels}
                  disabled={loadingLevels}
                >
                  Réessayer
                </button>

              </div>

            )}

            <div className="mentor-project-form-chips">

              {studyLevels.map(level => {

                const checked =
                  level.id !== null &&
                  selectedLevels.includes(level.id)

                const disabled =
                  loadingLevels ||
                  level.id === null

                return (

                  <label
                    className={checked ? 'selected' : ''}
                    key={level.niveau}
                    style={{
                      opacity: disabled ? 0.5 : 1,
                      cursor: disabled
                        ? 'not-allowed'
                        : 'pointer',
                    }}
                  >

                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={disabled}
                      onChange={() => {

                        toggleSelection(
                          level.id,
                          selectedLevels,
                          setSelectedLevels
                        )

                        setFormMessage('')

                      }}
                    />

                    <span className="mentor-project-form-checkbox">

                      {checked && <Check size={12} />}

                    </span>

                    {level.niveau}

                  </label>

                )
              })}

            </div>

            {!loadingLevels &&
              !levelError &&
              studyLevels.some(
                level => level.id === null
              ) && (

                <p className="project-task-warning">
                  Certains niveaux sont absents ou en double
                  dans la base de données.
                </p>

              )}

          </fieldset>

        </section>

        {/* ====================================== */}
        {/* COMPÉTENCES REQUISES                   */}
        {/* ====================================== */}

        <section className="mentor-project-form-section">

          <div className="mentor-project-form-section-heading">

            <span className="mentor-project-form-section-icon skills">
              <CheckCircle2 size={17} />
            </span>

            <div>

              <h2>Compétences requises</h2>

              <p>
                Sélectionnez les compétences nécessaires
                et définissez leur importance.
              </p>

            </div>

            <span className="mentor-project-form-selection-count">
              {selectedSkills.length} compétence(s)
            </span>

          </div>

          <div className="project-tasks-container">

            <div className="project-tasks-tabs">

              <button
                type="button"
                aria-pressed={skillMode === 'existing'}
                className={
                  skillMode === 'existing'
                    ? 'project-task-tab active'
                    : 'project-task-tab'
                }
                onClick={() =>
                  changeSkillMode('existing')
                }
              >

                <ListChecks size={17} />

                Compétences existantes

              </button>

              <button
                type="button"
                aria-pressed={skillMode === 'new'}
                className={
                  skillMode === 'new'
                    ? 'project-task-tab active'
                    : 'project-task-tab'
                }
                onClick={() =>
                  changeSkillMode('new')
                }
              >

                <PencilLine size={16} />

                Nouvelle compétence

              </button>

            </div>

            <div className="project-task-input-row">

              {skillMode === 'existing' ? (

                <select
                  className="project-task-select"
                  aria-label="Sélectionner une compétence"
                  value={selectedSkill}
                  onChange={event => {

                    setSelectedSkill(event.target.value)
                    setSkillMessage('')

                  }}
                  disabled={
                    loadingSkills ||
                    existingSkills.length === 0
                  }
                >

                  <option value="">

                    {loadingSkills
                      ? 'Chargement des compétences...'
                      : skillError
                        ? 'Chargement indisponible'
                        : existingSkills.length === 0
                          ? 'Aucune compétence disponible'
                          : 'Sélectionner une compétence'}

                  </option>

                  {existingSkills.map(skill => (

                    <option
                      key={skill.id}
                      value={String(skill.id)}
                      disabled={selectedSkills.some(
                        item =>
                          item.libelle.toLowerCase() ===
                          skill.libelle.trim().toLowerCase()
                      )}
                    >

                      {skill.libelle}

                    </option>

                  ))}

                </select>

              ) : (

                <input
                  className="project-task-input"
                  type="text"
                  value={skillInput}
                  onChange={event => {

                    setSkillInput(event.target.value)
                    setSkillMessage('')

                  }}
                  placeholder="Saisir une nouvelle compétence..."
                  aria-label="Nouvelle compétence"
                  maxLength={100}
                  onKeyDown={event => {

                    if (event.key === 'Enter') {

                      event.preventDefault()
                      addSkill()

                    }

                  }}
                />

              )}

              <button
                className="project-task-add-button"
                type="button"
                onClick={addSkill}
                disabled={
                  skillMode === 'existing'
                    ? !selectedSkill || loadingSkills
                    : !skillInput.trim()
                }
              >

                <Plus size={18} />

                Ajouter

              </button>

            </div>

            {skillMode === 'existing' && skillError && (

              <div
                className="project-task-error"
                role="status"
              >

                <span>{skillError}</span>

                <button
                  type="button"
                  onClick={fetchSkills}
                  disabled={loadingSkills}
                >

                  Réessayer

                </button>

              </div>

            )}

            {skillMessage && (

              <p
                className="project-task-warning"
                role="status"
              >

                {skillMessage}

              </p>

            )}

            <div className="project-task-list">

              {selectedSkills.length === 0 ? (

                <div className="project-task-empty">

                  <CheckCircle2 size={28} />

                  <p>Aucune compétence ajoutée</p>

                  <small>
                    Sélectionnez ou créez votre
                    première compétence.
                  </small>

                </div>

              ) : (

                selectedSkills.map((skill, index) => (

                  <div
                    className="project-task-card"
                    key={skill.libelle.toLowerCase()}
                    style={{
                      flexWrap: 'wrap',
                    }}
                  >

                    <span className="project-task-number">
                      C{index + 1}
                    </span>

                    <span className="project-task-name">
                      {skill.libelle}
                    </span>

                    {/* POIDS */}

                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '7px',
                        fontSize: '12px',
                        color: '#52675a',
                      }}
                    >

                      Poids

                      <input
                        type="number"
                        min="0.01"
                        step="any"
                        required
                        value={skill.poids}
                        onChange={event =>
                          updateSkillWeight(
                            index,
                            event.target.value
                          )
                        }
                        aria-label={`Poids de ${skill.libelle}`}
                        style={{
                          width: '65px',
                          padding: '7px',
                          border: '1px solid #dce6dd',
                          borderRadius: '8px',
                          backgroundColor: '#ffffff',
                          color: '#26382c',
                          textAlign: 'center',
                        }}
                      />

                    </label>

                    <span
                      style={{
                        fontSize: '11px',
                        padding: '5px 9px',
                        borderRadius: '6px',
                        backgroundColor: skill.id != null
                          ? '#e8f3eb'
                          : '#fff4df',
                        color: skill.id != null
                          ? '#397552'
                          : '#a16b18',
                      }}
                    >

                      {skill.id != null
                        ? 'Existante'
                        : 'Nouvelle'}

                    </span>

                    <button
                      type="button"
                      className="project-task-delete"
                      onClick={() => removeSkill(index)}
                      aria-label={`Supprimer ${skill.libelle}`}
                      title="Supprimer la compétence"
                    >

                      <Trash2 size={17} />

                    </button>

                  </div>

                ))

              )}

            </div>

          </div>

        </section>

        {/* ====================================== */}
        {/* OBJECTIFS DU PROJET                    */}
        {/* ====================================== */}

        <section className="mentor-project-form-section">

          <div className="mentor-project-form-section-heading">

            <span className="mentor-project-form-section-icon objectives">

              <Target size={17} />

            </span>

            <div>

              <h2>Objectifs du projet</h2>

              <p>
                Décrivez les résultats attendus
                à la fin du stage.
              </p>

            </div>

            <span className="mentor-project-form-item-count">

              {objectives.length} objectif
              {objectives.length > 1 ? 's' : ''}

            </span>

          </div>

          <div className="mentor-project-form-item-list">

            {objectives.map((objective, index) => (

              <div
                className="mentor-project-form-item"
                key={`objective-${index}`}
              >

                <span className="mentor-project-form-item-number">

                  {String(index + 1).padStart(2, '0')}

                </span>

                <input
                  type="text"
                  value={objective}
                  onChange={event =>
                    updateItem(
                      objectives,
                      setObjectives,
                      index,
                      event.target.value
                    )
                  }
                  placeholder={
                    index === 0
                      ? 'Ex. Créer une interface utilisateur intuitive'
                      : 'Décrivez un objectif concret'
                  }
                  aria-label={`Objectif ${index + 1}`}
                  required
                  maxLength={180}
                />

                <button
                  type="button"
                  aria-label={`Supprimer l’objectif ${index + 1}`}
                  disabled={objectives.length === 1}
                  onClick={() =>
                    removeItem(
                      objectives,
                      setObjectives,
                      index
                    )
                  }
                >

                  <X size={17} />

                </button>

              </div>

            ))}

          </div>

          <button
            className="mentor-project-form-add"
            type="button"
            onClick={() =>
              setObjectives([...objectives, ''])
            }
          >

            <Plus size={15} />

            Ajouter un objectif

          </button>

        </section>

        {/* ====================================== */}
        {/* TÂCHES DU PROJET                       */}
        {/* ====================================== */}

        <section className="mentor-project-form-section">

          <div className="mentor-project-form-section-heading">

            <span className="mentor-project-form-section-icon tasks">

              <ClipboardList size={17} />

            </span>

            <div>

              <h2>Tâches du projet</h2>

              <p>
                Définissez les tâches à réaliser
                durant le stage.
              </p>

            </div>

            <span className="mentor-project-form-item-count">

              {tasks.length} tâche
              {tasks.length > 1 ? 's' : ''}

            </span>

          </div>

          <div className="project-tasks-container">

            <div className="project-tasks-tabs">

              <button
                type="button"
                aria-pressed={taskMode === 'existing'}
                className={
                  taskMode === 'existing'
                    ? 'project-task-tab active'
                    : 'project-task-tab'
                }
                onClick={() =>
                  changeTaskMode('existing')
                }
              >

                <ListChecks size={17} />

                Tâches existantes

              </button>

              <button
                type="button"
                aria-pressed={taskMode === 'new'}
                className={
                  taskMode === 'new'
                    ? 'project-task-tab active'
                    : 'project-task-tab'
                }
                onClick={() =>
                  changeTaskMode('new')
                }
              >

                <PencilLine size={16} />

                Nouvelle tâche

              </button>

            </div>

            <div className="project-task-input-row">

              {taskMode === 'existing' ? (

                <select
                  className="project-task-select"
                  aria-label="Sélectionner une tâche"
                  value={selectedTask}
                  onChange={event => {

                    setSelectedTask(event.target.value)
                    setTaskMessage('')

                  }}
                  disabled={
                    loadingTasks ||
                    existingTasks.length === 0
                  }
                >

                  <option value="">

                    {loadingTasks
                      ? 'Chargement des tâches...'
                      : taskError
                        ? 'Chargement indisponible'
                        : existingTasks.length === 0
                          ? 'Aucune tâche disponible'
                          : 'Sélectionner une tâche'}

                  </option>

                  {existingTasks.map(task => (

                    <option
                      key={task.id}
                      value={String(task.id)}
                      disabled={tasks.some(
                        item =>
                          item.toLowerCase() ===
                          task.libelle.trim().toLowerCase()
                      )}
                    >

                      {task.libelle}

                    </option>

                  ))}

                </select>

              ) : (

                <input
                  className="project-task-input"
                  type="text"
                  value={taskInput}
                  onChange={event => {

                    setTaskInput(event.target.value)
                    setTaskMessage('')

                  }}
                  placeholder="Saisir une nouvelle tâche..."
                  aria-label="Nouvelle tâche"
                  maxLength={180}
                  onKeyDown={event => {

                    if (event.key === 'Enter') {

                      event.preventDefault()
                      addTask()

                    }

                  }}
                />

              )}

              <button
                className="project-task-add-button"
                type="button"
                onClick={addTask}
                disabled={
                  taskMode === 'existing'
                    ? !selectedTask || loadingTasks
                    : !taskInput.trim()
                }
              >

                <Plus size={18} />

                Ajouter

              </button>

            </div>

            {taskMode === 'existing' && taskError && (

              <div
                className="project-task-error"
                role="status"
              >

                <span>{taskError}</span>

                <button
                  type="button"
                  onClick={fetchTasks}
                  disabled={loadingTasks}
                >

                  Réessayer

                </button>

              </div>

            )}

            {taskMessage && (

              <p
                className="project-task-warning"
                role="status"
              >

                {taskMessage}

              </p>

            )}

            <div className="project-task-list">

              {tasks.length === 0 ? (

                <div className="project-task-empty">

                  <ClipboardList size={28} />

                  <p>Aucune tâche ajoutée</p>

                  <small>
                    Sélectionnez ou créez votre
                    première tâche.
                  </small>

                </div>

              ) : (

                tasks.map((task, index) => (

                  <div
                    className="project-task-card"
                    key={task}
                  >

                    <span className="project-task-number">

                      T{index + 1}

                    </span>

                    <span className="project-task-name">

                      {task}

                    </span>

                    <button
                      type="button"
                      className="project-task-delete"
                      onClick={() => removeTask(index)}
                      aria-label={`Supprimer la tâche ${index + 1}`}
                      title="Supprimer la tâche"
                    >

                      <Trash2 size={17} />

                    </button>

                  </div>

                ))

              )}

            </div>

          </div>

        </section>

        {/* MESSAGE DU FORMULAIRE */}

        {formMessage && (

          <div
            className="mentor-project-form-message"
            role="status"
          >

            <Clock3 size={17} />

            <span>{formMessage}</span>

            <button
              type="button"
              aria-label="Fermer le message"
              onClick={() => setFormMessage('')}
            >

              <X size={16} />

            </button>

          </div>

        )}

        {/* BOUTONS DU FORMULAIRE */}

        <footer className="mentor-project-form-actions">

          <span>

            <Clock3 size={14} />

            Vous pourrez retrouver votre projet
            dans la gestion des projets.

          </span>

          <div>

            <Link
              className="mentor-project-form-cancel"
              to="/mentor/projets"
            >

              Annuler

            </Link>

            <button
              className="mentor-project-form-submit"
              type="submit"
              disabled={saving || loadingLevels}
              style={{
                opacity: saving ? 0.7 : 1,
                cursor: saving || loadingLevels
                  ? 'not-allowed'
                  : 'pointer',
              }}
            >

              <Send size={16} />

              {saving
                ? 'Enregistrement...'
                : 'Enregistrer le projet'}

            </button>

          </div>

        </footer>

      </form>

    </div>

  )
}

export default FormulaireProjet