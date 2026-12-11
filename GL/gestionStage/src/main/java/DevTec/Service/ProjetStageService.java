package DevTec.Service;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import DevTec.Classes.Competence;
import DevTec.Classes.CompetenceProjet;
import DevTec.Classes.Mentor;
import DevTec.Classes.NiveauEtudes;
import DevTec.Classes.ProjetStage;

import DevTec.Repository.CompetenceRepository;
import DevTec.Repository.MentorRepository;
import DevTec.Repository.NiveauEtudesRepository;
import DevTec.Repository.ProjetStageRepository;

@Service
public class ProjetStageService {

    private final ProjetStageRepository repository;
    private final NiveauEtudesRepository niveauRepository;
    private final MentorRepository mentorRepository;
    private final CompetenceRepository competenceRepository;

    public ProjetStageService(
            ProjetStageRepository repository,
            NiveauEtudesRepository niveauRepository,
            MentorRepository mentorRepository,
            CompetenceRepository competenceRepository) {

        this.repository = repository;
        this.niveauRepository = niveauRepository;
        this.mentorRepository = mentorRepository;
        this.competenceRepository = competenceRepository;
    }

    // 1. Récupérer le mentor connecté

    private Mentor getMentorConnecte() {

        Authentication authentication =
                SecurityContextHolder.getContext()
                        .getAuthentication();

        if (authentication == null ||
                !authentication.isAuthenticated()) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Utilisateur non connecté"
            );
        }

        return mentorRepository
                .findByCompteLogin(authentication.getName())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.FORBIDDEN,
                                "Mentor connecté introuvable"
                        ));
    }

    // 2. Ajouter un projet

    @Transactional
    public ProjetStage ajouterProjet(ProjetStage p) {

        Mentor mentor = getMentorConnecte();

        verifierDates(p);

        if (p.getTitre() == null ||
                p.getTitre().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Le titre du projet est obligatoire"
            );
        }

        p.setId(null);
        p.setMentor(mentor);
        p.setDateLimiteCandidature(null);
        // Associer les niveaux d'études existants

        Set<NiveauEtudes> niveaux = new HashSet<>();

        if (p.getNiveau() != null) {

            for (NiveauEtudes n : p.getNiveau()) {

                if (n.getId() == null) {

                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Identifiant du niveau obligatoire"
                    );
                }

                NiveauEtudes niveau =
                        niveauRepository.findById(n.getId())
                                .orElseThrow(() ->
                                        new ResponseStatusException(
                                                HttpStatus.NOT_FOUND,
                                                "Niveau introuvable"
                                        ));

                niveaux.add(niveau);
            }
        }

        if (niveaux.isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Sélectionnez au moins un niveau"
            );
        }

        p.setNiveau(niveaux);

        // Associer les tâches au projet

        if (p.getTaches() == null ||
                p.getTaches().isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ajoutez au moins une tâche"
            );
        }

        p.getTaches().forEach(tache -> {

            if (tache.getLibelle() == null ||
                    tache.getLibelle().isBlank()) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Le libellé de la tâche est obligatoire"
                );
            }

            tache.setId(null);
            tache.setProjetStage(p);
        });

        // Vérifier les compétences

        if (p.getCompetences() == null ||
                p.getCompetences().isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ajoutez au moins une compétence"
            );
        }

        Set<CompetenceProjet> competencesProjet =
                new HashSet<>();

        Set<Long> idsCompetences = new HashSet<>();

        for (CompetenceProjet cp : p.getCompetences()) {

            if (cp.getCompetence() == null) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Compétence obligatoire"
                );
            }

            Competence competenceRecue =
                    cp.getCompetence();

            Competence competence;

            // Cas 1 : compétence existante

            if (competenceRecue.getId() != null) {

                competence = competenceRepository
                        .findById(competenceRecue.getId())
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Compétence introuvable"
                                ));

            } else {

                // Cas 2 : nouvelle compétence

                String libelle =
                        competenceRecue.getLibelle();

                if (libelle == null ||
                        libelle.isBlank()) {

                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Libellé de compétence obligatoire"
                    );
                }

                competence = competenceRepository
                        .findByLibelleIgnoreCase(libelle.trim())
                        .orElseGet(() -> {

                            Competence nouvelle =
                                    new Competence();

                            nouvelle.setLibelle(
                                    libelle.trim()
                            );

                            return competenceRepository
                                    .save(nouvelle);
                        });
            }

            // Empêcher les doublons

            if (!idsCompetences.add(competence.getId())) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Compétence ajoutée plusieurs fois"
                );
            }

            // Vérifier le poids

            Double poids = cp.getPoids();

            if (poids == null) {

                poids = 1.0;
            }

            if (!Double.isFinite(poids) || poids <= 0) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Le poids doit être positif"
                );
            }

            // Créer l'association

            CompetenceProjet association =
                    new CompetenceProjet();

            association.setCompetence(competence);
            association.setPoids(poids);
            association.setProjetStage(p);

            competencesProjet.add(association);
        }

        p.setCompetences(competencesProjet);

        // Enregistrement direct dans MySQL

        return repository.save(p);
    }

    // 3. Afficher tous les projets

    public List<ProjetStage> getAllProjets() {

        return repository.findAll();
    }

    // 4. Chercher un projet par ID

    public ProjetStage getProjetById(Long id) {

        return repository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Projet introuvable"
                        ));
    }

    // 5. Vérifier le propriétaire du projet

    private ProjetStage verifierProprietaire(Long id) {

        ProjetStage projet = getProjetById(id);

        Mentor mentor = getMentorConnecte();

        if (!projet.getMentor().getId()
                .equals(mentor.getId())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Ce projet ne vous appartient pas"
            );
        }

        return projet;
    }

    // 6. Modifier un projet

    @Transactional
    public ProjetStage modifierProjet(
            Long id,
            ProjetStage p) {

        ProjetStage ancien =
                verifierProprietaire(id);
        verifierDates(p);

        ancien.setTitre(p.getTitre());
        ancien.setDateDebut(p.getDateDebut());
        ancien.setDateFin(p.getDateFin());
        ancien.setDescription(p.getDescription());
        ancien.setObjectis(p.getObjectis());

        return repository.save(ancien);
    }

    // 7. Supprimer un projet

    @Transactional
    public void supprimerProjet(Long id) {

        ProjetStage projet =
                verifierProprietaire(id);

        repository.delete(projet);
    }

    // 8. Associer un niveau d'études

    @Transactional
    public ProjetStage associerNiveau(
            Long projetId,
            Long niveauId) {

        ProjetStage projet =
                verifierProprietaire(projetId);

        NiveauEtudes niveau =
                niveauRepository.findById(niveauId)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Niveau introuvable"
                                ));

        projet.getNiveau().add(niveau);

        return repository.save(projet);
    }

 // 9. Modifier la date limite de candidature

    @Transactional
    public ProjetStage modifierDateLimite(
            Long projetId,
            LocalDate dateLimite) {

        ProjetStage projet = getProjetById(projetId);

        // Vérifier que la date limite est renseignée

        if (dateLimite == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La date limite est obligatoire");
        }

        // Empêcher une date dans le passé

        if (dateLimite.isBefore(LocalDate.now())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La date limite ne peut pas être dans le passé");
        }

        // Vérifier que la date limite précède le début du stage

        if (projet.getDateDebut() != null
                && !dateLimite.isBefore(projet.getDateDebut())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La date limite doit être avant le début du stage");
        }

        // Enregistrer la date limite

        projet.setDateLimiteCandidature(dateLimite);

        return repository.save(projet);
    }
 // 10. Vérifier les dates du projet

    private void verifierDates(ProjetStage p) {

        if (p.getDateDebut() != null
                && p.getDateFin() != null
                && p.getDateFin().isBefore(p.getDateDebut())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La date de fin doit être après la date de début"
            );
        }
    }
}