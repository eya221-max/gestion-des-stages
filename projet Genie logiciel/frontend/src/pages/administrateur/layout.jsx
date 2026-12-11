import React, { useEffect, useState } from "react";
import {Activity,Bell,ChevronRight,FileCheck2,LayoutDashboard,LockKeyhole,LogOut,Pencil,Plus,Search,Trash2,UserRound,UserRoundCog,UsersRound,X,} from "lucide-react";
import { NavLink } from "react-router-dom";
import "./layout.css";
import axios from "axios";
import { toast } from "react-toastify";

const roleLabels = {
  AGENT_RH: "Responsable RH",
  MENTOR: "Mentor",
};
const getAccountDisplayName = (account) => {
  const firstName =account.prenom || account.firstName || account.firstname;
  const lastName =account.nom || account.lastName || account.lastname;
  const fullName = [firstName, lastName].filter(Boolean).join(" ");
  return (fullName || account.name || account.login || "Nom non renseigné");
};

function Layout() {
  const [isCreateModalOpen, setIsCreateModalOpen] =useState(false);
  const [selectedAccount, setSelectedAccount] =useState(null);    //Hedhi nstockiw fiha compte eli administrateur y7eb ymodifih
  const [searchTerm, setSearchTerm] = useState("");  //hethi nstockiw fiha el recherche eli 3malha l'admin
  const [accounts, setAccounts] = useState([]); //hethi nstockiw fiha el comptes eli jeyin mel backend
  const [selectedRole, setSelectedRole] = useState("");  //hethi nstockiw fiha el role eli 3malha l'admin selection fi modal creation
  const filteredAccounts = accounts.filter((account) =>
    `${getAccountDisplayName(account)} ${account.role}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase()) //Tverifi est-ce que texte contient kelma recherchée
  );

  // RÉCUPÉRATION DES COMPTES
  useEffect(() => {
    const auth = sessionStorage.getItem("auth"); //Ki administrateur ya3mel connexion, informations d'authentification yetstockaw fi sessionStorage.
     axios.get("http://localhost:8080/api/comptes", {headers: {Authorization: `Basic ${auth}`,}, })
      .then((res) => setAccounts(res.data))
      .catch((error) => {
        console.log("Erreur :", error.response?.status);
        console.log("Détails :", error.response?.data);
      });
  }, []);

  useEffect(() => {
    if (!isCreateModalOpen) return undefined;
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsCreateModalOpen(false);
      }
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown",handleEscape);
    };
  }, [isCreateModalOpen]);

  // CRÉATION D'UN COMPTE
  const handleCreateUser = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const compte = {
      login: form.elements.namedItem("login").value,
      mdp: form.elements.namedItem("password").value,
      role: form.elements.namedItem("role").value,
    };
    // Spécialité uniquement pour le Mentor
    if (compte.role === "MENTOR") {
      const specialite = form.elements
        .namedItem("specialite")
        .value.trim();
      if (!specialite) {
        toast.error("La spécialité est obligatoire.");
        return;
      }
      compte.specialite = specialite;
    }
    try {
      const res = await axios.post("http://localhost:8080/api/comptes",compte,
        { headers: { Authorization: `Basic ${sessionStorage.getItem("auth")}`, },}
      );
      setAccounts((prev) => [...prev, res.data]);
      setIsCreateModalOpen(false);
      setSelectedRole("");
      toast.success("Compte créé avec succès !");
    } catch (error) {
      if (error.response?.status === 409) {
        toast.error("Cet identifiant existe déjà.");
      } else {
        toast.error("Erreur lors de la création du compte.");
      }
    }
  };

  // MODIFICATION D'UN COMPTE
  const handleUpdateUser = async (e) => {
    e.preventDefault();
    const form = e.target;
    const compte = {
      login: form.login.value,
      mdp: form.password.value,
    };
    try {

      const res = await axios.put(`http://localhost:8080/api/comptes/${selectedAccount.id}`,
        compte,
        {
          headers: {
            Authorization: `Basic ${sessionStorage.getItem("auth")}`,
          },
        }
      );
      setAccounts(accounts.map((a) =>a.id === selectedAccount.id ? res.data : a));
      setSelectedAccount(null);
      toast.success("Compte modifié avec succès !");
    } catch (error) {
      toast.error("Erreur lors de la modification");
    }

  };
  // SUPPRESSION D'UN COMPTE
  const handleDeleteUser = async (account) => {

    if (!window.confirm(`Supprimer le compte ${account.login} ?`)) {return;}
    try {
      await axios.delete(
        `http://localhost:8080/api/comptes/${account.id}`,
        {
          headers: {
            Authorization: `Basic ${sessionStorage.getItem("auth")}`,
          },
        }
      );
      setAccounts((prev) =>
        prev.filter((a) => a.id !== account.id)
      );

      toast.success("Compte supprimé avec succès !");

    } catch (error) {
      if (error.response?.status === 409) {

        toast.error(
          "Suppression impossible : ce compte est associé à un Mentor ou un Agent RH."
        );

      } else {

        toast.error("Erreur lors de la suppression du compte.");

      }

    }

  };

  // ==========================================
  // INTERFACE ADMINISTRATEUR
  // ==========================================

  return (

    <div className="admin-layout">
      {/* SIDEBAR */}
      <aside className="admin-sidebar">
        <NavLink
          to="/administrateur"
          className="admin-brand"
          aria-label="Accueil administration"
        >
          <span className="admin-brand-mark">
            <Activity size={21} strokeWidth={2.4} />
          </span>
          <span className="admin-brand-copy">
            <strong>
              Dev<span>Tec</span>
            </strong>

            <small>ESPACE ADMINISTRATEUR</small>

          </span>

        </NavLink>

        <div className="admin-nav-label">
          MENU PRINCIPAL
        </div>
        <nav
          className="admin-navigation"
          aria-label="Navigation administrateur"
        >
          <NavLink
            to="/administrateur"
            end
            className="admin-nav-link is-active"
          >
            <LayoutDashboard size={20} />
            <span>Gestion des comptes</span>
            <ChevronRight
              className="admin-nav-chevron"
              size={16}
            />
          </NavLink>
        </nav>
        <div className="admin-sidebar-bottom">

          <div className="admin-user-card">

            <div
              className="admin-avatar"
              aria-hidden="true"
            > AD</div>
            <div className="admin-user-copy">
              <strong>Administrateur</strong>
              <span>Gestion de la plateforme</span>
            </div>
            <button
              className="admin-logout"
              type="button"
              aria-label="Se déconnecter"
              onClick={() => {sessionStorage.removeItem("auth");
                window.location.href = "/connexion";
              }}
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>
      {/* CONTENU PRINCIPAL */}
      <main className="admin-main">
        <header className="admin-topbar">
          <div className="admin-breadcrumb">
            <span>Administration</span>
            <ChevronRight
              size={15}
              aria-hidden="true"
            />
            <span>Tableau de bord</span>
          </div>
          <div className="admin-topbar-actions">
            <span className="admin-topbar-status">
              <span className="admin-status-dot" />
              Système opérationnel
            </span>
            <button
              className="admin-notification"
              type="button"
              aria-label="Notifications"
            >
              <Bell size={19} />
              <span className="admin-notification-dot" />
            </button>
          </div>
        </header>
        <section className="admin-page">
          <div className="admin-page-heading">
            <div>
              <p className="admin-eyebrow">
                GESTION DES ACCÈS
              </p>
              <h1 className="admin-page-title">
                Comptes & droits d’accès
              </h1>
              <p className="admin-page-description">
                Créez, consultez et gérez les accès
                à la plateforme DevTec.
              </p>
            </div>

            <button
              className="admin-create-button"
              type="button"
              onClick={() => {
                setSelectedRole("");
                setIsCreateModalOpen(true);
              }}
            >
              <Plus size={18} strokeWidth={2.2} />
              <span>Créer un utilisateur</span>
            </button>
          </div>
          <div className="admin-content">
            {/* STATISTIQUES */}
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
                  <div className="admin-metric-copy">
                    <p>Utilisateurs</p>
                    <strong>{accounts.length}</strong>
                    <small>Comptes totaux</small>
                  </div>
                </article>
                <article className="admin-metric-card">
                  <div
                    className="admin-metric-icon"
                    aria-hidden="true"
                  >
                    <Activity
                      size={20}
                      strokeWidth={1.8}
                    />
                  </div>
                  <div className="admin-metric-copy">
                    <p>Responsable RH</p>
                    <strong>
                      {
                        accounts.filter(
                          (account) =>
                            account.role === "AGENT_RH"
                        ).length
                      }
                    </strong>
                    <small>Accès actif</small>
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
                  <div className="admin-metric-copy">
                    <p>Mentors</p>
                    <strong>
                      {
                        accounts.filter(
                          (account) =>
                            account.role === "MENTOR"
                        ).length
                      }
                    </strong>
                    <small>Accompagnateurs</small>
                  </div>
                </article>
              </div>
            </div>
            {/* TABLEAU DES COMPTES */}
            <section
              className="admin-activity-card"
              aria-labelledby="admin-activity-title"
            >
              <div className="admin-activity-heading">
                <div>
                  <h2 id="admin-activity-title">
                    Comptes enregistrés dans le système DevTec
                  </h2>
                  <p>
                    {accounts.length} utilisateur
                    {accounts.length > 1 ? "s" : ""}
                    {" dans l’annuaire"}
                  </p>
                </div>
                <label className="admin-account-search">
                  <Search
                    size={16}
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    placeholder="Rechercher un compte"
                    aria-label="Rechercher un compte"
                    value={searchTerm}
                    onChange={(event) =>
                      setSearchTerm(event.target.value)
                    }
                  />
                </label>
              </div>
              <div className="admin-account-table-wrap">
                <table className="admin-account-table">
                  <thead>
                    <tr>
                      <th scope="col">
                        Nom et prénom
                      </th>
                      <th scope="col">
                        Rôle
                      </th>
                      <th
                        className="admin-table-actions-heading"
                        scope="col"
                      > Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAccounts.map((account) => (
                      <tr key={account.id}>
                        <td>
                          <div className="admin-account-user">
                            <span
                              className="admin-account-avatar"
                              aria-hidden="true"
                            >
                              {getAccountDisplayName(account)
                                .trim()
                                .charAt(0)
                                .toUpperCase()}

                            </span>
                            <strong>
                              {getAccountDisplayName(account)}
                            </strong>
                          </div>

                        </td>

                        <td>

                          <span
                            className={`admin-role-badge admin-role-${account.role
                              .toLowerCase()
                              .replaceAll("_", "-")
                              .replaceAll(" ", "-")}`}
                          >

                            {roleLabels[account.role] ||
                              account.role}

                          </span>

                        </td>

                        {/* ACTIONS */}

                        <td>

                          <div className="admin-table-actions">

                            <button
                              type="button"
                              aria-label={`Modifier ${account.login}`}
                              title="Modifier"
                              onClick={() =>
                                setSelectedAccount(account)
                              }
                            >

                              <Pencil size={15} />

                            </button>

                            <button
                              type="button"
                              aria-label={`Supprimer ${account.login}`}
                              title="Supprimer"
                              onClick={() =>
                                handleDeleteUser(account)
                              }
                            >

                              <Trash2 size={15} />

                            </button>

                          </div>

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

                {filteredAccounts.length === 0 && (

                  <div className="admin-table-empty">

                    <UsersRound size={22} />

                    <h3>Aucun compte trouvé</h3>

                    <p>Essayez une autre recherche.</p>

                  </div>

                )}

              </div>

            </section>

          </div>

        </section>

      </main>

      {/* ====================================== */}
      {/* MODAL CRÉATION D'UN COMPTE              */}
      {/* ====================================== */}

      {isCreateModalOpen && (

        <div
          className="admin-modal-overlay"
          role="presentation"
          onMouseDown={(event) => {

            if (event.target === event.currentTarget) {

              setIsCreateModalOpen(false);

            }

          }}
        >

          <section
            className="admin-create-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-create-modal-title"
          >

            <header className="admin-modal-header">

              <div>

                <h2 id="admin-create-modal-title">

                  Créer un Nouveau Compte Utilisateur

                </h2>

                <p>

                  Génération d'accès sécurisé
                  et attribution de rôle

                </p>

              </div>

              <button
                className="admin-modal-close"
                type="button"
                aria-label="Fermer"
                onClick={() =>
                  setIsCreateModalOpen(false)
                }
              >

                <X size={19} />

              </button>

            </header>

            <form
              className="admin-create-form"
              onSubmit={handleCreateUser}
            >

              {/* IDENTIFIANT */}

              <div className="admin-form-row admin-form-full">

                <label htmlFor="admin-user-login">

                  Identifiant

                </label>

                <div className="admin-form-input">

                  <UserRound
                    size={17}
                    aria-hidden="true"
                  />

                  <input
                    id="admin-user-login"
                    name="login"
                    type="text"
                    placeholder="Saisir l'identifiant"
                    autoComplete="username"
                    required
                  />

                </div>

              </div>

              {/* RÔLE */}

              <div className="admin-form-row admin-form-full">

                <label htmlFor="admin-user-role">

                  Rôle

                </label>

                <div className="admin-form-input">

                  <UserRoundCog
                    size={17}
                    aria-hidden="true"
                  />

                  <select
                    id="admin-user-role"
                    name="role"
                    value={selectedRole}
                    onChange={(event) =>
                      setSelectedRole(event.target.value)
                    }
                    required
                  >

                    <option value="" disabled>

                      Sélectionner un rôle

                    </option>

                    <option value="AGENT_RH">

                      Responsable RH

                    </option>

                    <option value="MENTOR">

                      Mentor

                    </option>

                  </select>

                </div>

              </div>

              {/* SPÉCIALITÉ UNIQUEMENT POUR LE MENTOR */}

              {selectedRole === "MENTOR" && (

                <div className="admin-form-row admin-form-full">

                  <label htmlFor="admin-user-specialite">

                    Spécialité

                  </label>

                  <div className="admin-form-input">

                    <UserRoundCog
                      size={17}
                      aria-hidden="true"
                    />

                    <input
                      id="admin-user-specialite"
                      name="specialite"
                      type="text"
                      placeholder="Ex. Développement Web"
                      required
                    />

                  </div>

                </div>

              )}

              {/* MOT DE PASSE */}

              <div className="admin-form-row admin-form-full">

                <label htmlFor="admin-user-password">

                  Mot de passe temporaire

                </label>

                <div className="admin-form-input">

                  <LockKeyhole
                    size={17}
                    aria-hidden="true"
                  />

                  <input
                    id="admin-user-password"
                    name="password"
                    type="password"
                    placeholder="8 caractères minimum"
                    minLength={8}
                    autoComplete="new-password"
                    required
                  />

                </div>

              </div>

              <footer className="admin-modal-footer">

                <button
                  className="admin-modal-cancel"
                  type="button"
                  onClick={() =>
                    setIsCreateModalOpen(false)
                  }
                >

                  Annuler

                </button>

                <button
                  className="admin-modal-submit"
                  type="submit"
                >

                  <Plus size={17} />

                  Créer le compte

                </button>

              </footer>

            </form>

          </section>

        </div>

      )}

      {/* ====================================== */}
      {/* MODAL MODIFICATION D'UN COMPTE          */}
      {/* ====================================== */}

      {selectedAccount && (

        <div className="admin-modal-overlay">

          <section className="admin-create-modal">

            <header className="admin-modal-header">

              <div>

                <h2>Modifier le compte</h2>

                <p>

                  Modification de l'identifiant
                  et du mot de passe

                </p>

              </div>

              <button
                className="admin-modal-close"
                type="button"
                onClick={() =>
                  setSelectedAccount(null)
                }
              >

                <X size={19} />

              </button>

            </header>

            <form
              className="admin-create-form"
              onSubmit={handleUpdateUser}
            >

              <div className="admin-form-row admin-form-full">

                <label>Identifiant</label>

                <div className="admin-form-input">

                  <UserRound size={17} />

                  <input
                    name="login"
                    type="text"
                    defaultValue={selectedAccount.login}
                    required
                  />

                </div>

              </div>

              <div className="admin-form-row admin-form-full">

                <label>Nouveau mot de passe</label>

                <div className="admin-form-input">

                  <LockKeyhole size={17} />

                  <input
                    name="password"
                    type="password"
                    placeholder="Laisser vide pour conserver l'ancien"
                  />

                </div>

              </div>

              <footer className="admin-modal-footer">

                <button
                  className="admin-modal-cancel"
                  type="button"
                  onClick={() =>
                    setSelectedAccount(null)
                  }
                >

                  Annuler

                </button>

                <button
                  className="admin-modal-submit"
                  type="submit"
                >

                  Enregistrer

                </button>

              </footer>

            </form>

          </section>
        </div>
      )}

    </div>

  );

}

export default Layout;