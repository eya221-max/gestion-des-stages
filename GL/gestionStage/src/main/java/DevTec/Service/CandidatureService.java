package DevTec.Service;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.server.ResponseStatusException;

import DevTec.Classes.Candidature;
import DevTec.Classes.Competence;
import DevTec.Classes.CompetenceProjet;
import DevTec.Classes.NiveauEtudes;
import DevTec.Classes.ProjetStage;
import DevTec.Classes.StatutCandidature;

import DevTec.Repository.CandidatureRepository;
import DevTec.Repository.CompetenceRepository;
import DevTec.Repository.NiveauEtudesRepository;
import DevTec.Repository.ProjetStageRepository;

@Service
@Transactional
public class CandidatureService {

    private final CandidatureRepository repository;
    private final NiveauEtudesRepository niveauRepository;
    private final CompetenceRepository competenceRepository;
    private final ProjetStageRepository projetStageRepository;
    private final EmailService emailService;

    // Service de génération des conventions
    private final ConventionStageService conventionStageService;

    public CandidatureService(
            CandidatureRepository repository,
            EmailService emailService,
            NiveauEtudesRepository niveauRepository,
            CompetenceRepository competenceRepository,
            ProjetStageRepository projetStageRepository,
            ConventionStageService conventionStageService) {

        this.repository = repository;
        this.emailService = emailService;
        this.niveauRepository = niveauRepository;
        this.competenceRepository = competenceRepository;
        this.projetStageRepository = projetStageRepository;
        this.conventionStageService = conventionStageService;
    }

    // 1. Ajouter une candidature

    public Candidature ajouterCandidature(Candidature c) {

        if (c.getProjetStage() == null
                || c.getProjetStage().getId() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Le projet est obligatoire");
        }

        if (c.getNiveauEtudes() == null
                || c.getNiveauEtudes().getId() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Le niveau d'études est obligatoire");
        }

        ProjetStage projet = projetStageRepository
                .findByIdForUpdate(c.getProjetStage().getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Projet introuvable"));

        if (projet.getNombrePlaces() == null
                || projet.getNombrePlaces() <= 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Nombre de places invalide");
        }

        if (projet.getDateLimiteCandidature() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ce projet n'est pas encore ouvert aux candidatures");
        }

        if (dateLimiteDepassee(projet)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La date limite de candidature est dépassée");
        }

        NiveauEtudes niveau = niveauRepository
                .findById(c.getNiveauEtudes().getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Niveau d'études introuvable"));

        c.setId(null);   //N7ottou ID à null 5ater a7na bech ncréiw nouvelle candidature
        c.setProjetStage(projet);  
        c.setNiveauEtudes(niveau);
        c.setDateCandidature(LocalDate.now());

        Set<Competence> competencesValides = new HashSet<>();
        if (c.getCompetences() != null) {

            for (Competence competence : c.getCompetences()) {

                if (competence == null
                        || competence.getId() == null) {

                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Identifiant de compétence obligatoire");
                }

                Competence competenceExistante =
                        competenceRepository
                                .findById(competence.getId())
                                .orElseThrow(() ->
                                        new ResponseStatusException(
                                                HttpStatus.BAD_REQUEST,
                                                "Compétence introuvable"));

                competencesValides.add(competenceExistante);
            }
        }

        c.setCompetences(competencesValides);

        // Calcul automatique du score

        c.setScore(calculerScoreInterne(c));

        // Initialisation du statut et du motif
        c.setStatut(StatutCandidature.EN_ATTENTE);
        c.setMotifRefus(null);

        // Enregistrement dans PostgreSQL

        Candidature resultat = repository.saveAndFlush(c);

        // Sélection automatique immédiate

        traiterProjet(projet);

        // Retourner la candidature après la décision automatique

        return chercherCandidature(resultat.getId());
    }

    // 2. Afficher toutes les candidatures triées

    public List<Candidature> getAllCandidatures() {

        return repository
                .findAllByOrderByScoreDescDateCandidatureAsc();
    }

    // 3. Récupérer les stagiaires du Mentor connecté

    public List<Candidature> getMesStagiaires() {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Mentor non connecté");
        }

        String login = authentication.getName();

        return repository
                .findByProjetStageMentorCompteLoginAndStatut(
                        login,
                        StatutCandidature.ACCEPTEE);
    }

    // 4. Chercher une candidature par ID

    public Candidature getCandidatureById(Long id) {

        return repository.findById(id).orElse(null);
    }

    // 5. Modifier une candidature

    public Candidature modifierCandidature(
            Long id, Candidature c) {

        Candidature ancien = chercherCandidature(id);

        ancien.setNomCandidat(c.getNomCandidat());
        ancien.setEmail(c.getEmail());

        return repository.save(ancien);
    }

    // 6. Supprimer une candidature

    public void supprimerCandidature(Long id) {

        repository.deleteById(id);
    }

    // 7. Calculer le score selon les compétences

     double calculerScoreInterne(Candidature c) {

        double poidsTotal = 0.0;  //bech njam3ou fih les poids mta3 les compétences eli talab'hom el Mentor
        double poidsCompatible = 0.0;    //bech njam3ou fih ken les poids mta3 les compétences eli talab'hom el Mentor w ya3rafhom el candidat.

        Set<Long> idsCompetences = new HashSet<>();  //bech njam3ou fih ken les poids mta3 les compétences eli talab'hom el Mentor w ya3rafhom el candidat.

        if (c.getCompetences() != null) {

            for (Competence competence : c.getCompetences()) {

                idsCompetences.add(competence.getId());
            }
        }

        for (CompetenceProjet cp :
                c.getProjetStage().getCompetences()) {

            if (cp.getCompetence() == null
                    || cp.getPoids() == null
                    || cp.getPoids() <= 0
                    || !Double.isFinite(cp.getPoids())) {

                continue;
            }

            poidsTotal += cp.getPoids();

            if (idsCompetences.contains(
                    cp.getCompetence().getId())) {

                poidsCompatible += cp.getPoids();
            }
        }

        if (poidsTotal == 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Le projet ne possède aucune compétence pondérée valide");
        }

        return (poidsCompatible / poidsTotal) * 100;
    }

    // 8. Recalculer le score d'une candidature

    public Double calculerScore(Long candidatureId) {

        Candidature c = chercherCandidature(candidatureId);

        double score = calculerScoreInterne(c);

        c.setScore(score);

        repository.save(c);

        return score;
    }

    // 9. Vérifier la compatibilité du niveau d'études

    private boolean niveauCompatible(Candidature c) { //Vérifier si le niveau d'études du candidat correspond aux niveaux demandés par le Mentor

        if (c.getNiveauEtudes() == null) {

            return false;
        }

        return c.getProjetStage()
                .getNiveau()
                .stream()
                .anyMatch(niveau ->
                        niveau.getId().equals(
                                c.getNiveauEtudes().getId()));
    }

    // 10. Vérifier si la date limite est dépassée

    private boolean dateLimiteDepassee(ProjetStage projet) {

        return projet.getDateLimiteCandidature() != null
                && LocalDate.now().isAfter(
                        projet.getDateLimiteCandidature());
    }

    // 11. Déterminer automatiquement le statut et le motif

    private StatutCandidature determinerStatut(
            Candidature c, long nombreAcceptes) {

        ProjetStage projet = c.getProjetStage();

        // Réinitialiser le motif de refus
        c.setMotifRefus(null);

        // Condition 1 : Niveau d'études compatible
        if (!niveauCompatible(c)) {

            c.setMotifRefus("Niveau d'études incompatible");

            return StatutCandidature.REFUSEE;
        }

        // Condition 2 : Au moins une compétence compatible
        if (c.getScore() <= 0.0) {

            c.setMotifRefus("Aucune compétence compatible");

            return StatutCandidature.REFUSEE;
        }

        // Condition 3 : Places disponibles
        if (nombreAcceptes >= projet.getNombrePlaces()) {

            c.setMotifRefus(
                    "Nombre de places saturé ("
                    + nombreAcceptes
                    + "/"
                    + projet.getNombrePlaces()
                    + ")");

            return StatutCandidature.REFUSEE;
        }

        // Toutes les conditions sont validées
        // Acceptation immédiate
        return StatutCandidature.ACCEPTEE;
    }
    // 12. Sélection automatique pour un projet

    private void traiterProjet(ProjetStage projet) {

        if (projet.getNombrePlaces() == null
                || projet.getNombrePlaces() <= 0) {

            return;
        }

        long nombreAcceptes =
                repository.countByProjetStageIdAndStatut(
                        projet.getId(),
                        StatutCandidature.ACCEPTEE);

        // Récupérer les candidatures en attente

        List<Candidature> candidatures =
                repository.findByProjetStageId(projet.getId())
                        .stream()
                        .filter(c -> c.getStatut()
                                == StatutCandidature.EN_ATTENTE)
                        .toList();

        // Recalculer les scores

        for (Candidature c : candidatures) {

            c.setScore(calculerScoreInterne(c));
        }

        // Trier par score décroissant puis date croissante

        List<Candidature> candidaturesTriees =
                candidatures.stream()
                        .sorted(
                                Comparator
                                        .comparing(
                                                Candidature::getScore,
                                                Comparator.reverseOrder())
                                        .thenComparing(
                                                Candidature::getDateCandidature,
                                                Comparator.nullsLast(
                                                        Comparator.naturalOrder()))
                                        .thenComparing(Candidature::getId)
                        )
                        .toList();

        // Traiter automatiquement chaque candidature

        for (Candidature c : candidaturesTriees) {

            StatutCandidature ancienStatut = c.getStatut();

            StatutCandidature nouveauStatut =
                    determinerStatut(c, nombreAcceptes);

            c.setStatut(nouveauStatut);

            // Aucun motif pour les candidatures non refusées

            if (nouveauStatut != StatutCandidature.REFUSEE) {

                c.setMotifRefus(null);
            }

            // Enregistrer le statut et le motif dans PostgreSQL

            Candidature candidatureEnregistree =
                    repository.saveAndFlush(c);

            // Vérification dans la console Spring Boot

            System.out.println(
                    "Candidature ID : "
                    + candidatureEnregistree.getId()
                    + " | Candidat : "
                    + candidatureEnregistree.getNomCandidat()
                    + " | Score : "
                    + candidatureEnregistree.getScore()
                    + " | Statut : "
                    + candidatureEnregistree.getStatut()
                    + " | Motif : "
                    + candidatureEnregistree.getMotifRefus()
            );

            // Si la candidature est acceptée

            if (nouveauStatut == StatutCandidature.ACCEPTEE) {

                nombreAcceptes++;

                // NOUVEAU : Génération automatique
                // de la convention de stage

                conventionStageService
                        .genererConventionAutomatique(
                                candidatureEnregistree.getId()
                        );
            }

            // Envoyer l'email après validation

            envoyerEmailDecision(
                    candidatureEnregistree,
                    ancienStatut);
        }
    }

 // 13. Envoyer un email après validation en base

    private void envoyerEmailDecision(
            Candidature c,
            StatutCandidature ancienStatut) {

        StatutCandidature nouveauStatut = c.getStatut();

        if (ancienStatut == nouveauStatut
                || nouveauStatut == StatutCandidature.EN_ATTENTE) {

            return;
        }

        String email = c.getEmail();
        String nom = c.getNomCandidat();
        String titre = c.getProjetStage().getTitre();
        String motif = c.getMotifRefus();

        TransactionSynchronizationManager
                .registerSynchronization(
                        new TransactionSynchronization() {

            @Override
            public void afterCommit() {

                try {

                    if (nouveauStatut ==
                            StatutCandidature.ACCEPTEE) {

                        emailService.envoyerAcceptation(
                                email, nom, titre);

                    } else if (nouveauStatut ==
                            StatutCandidature.REFUSEE) {

                        if ("Niveau d'études incompatible"
                                .equals(motif)) {

                            emailService.envoyerRefusNiveau(
                                    email, nom, titre);

                        } else if ("Aucune compétence compatible"
                                .equals(motif)) {

                            emailService.envoyerRefus(
                                    email, nom, titre);

                        } else if (motif != null
                                && motif.startsWith(
                                        "Nombre de places saturé")) {

                            emailService.envoyerRefusPlaces(
                                    email, nom, titre);

                        } else {

                            System.err.println(
                                    "Motif de refus inconnu : "
                                    + motif);
                        }
                    }

                } catch (Exception e) {

                    System.err.println(
                            "Erreur d'envoi email : "
                            + e.getMessage());
                }
            }
        });
    }
    // 14. Traitement automatique chaque minute

    public List<Candidature> traiterCandidatures() {

        List<Long> projetsIds =
                repository.findByStatut(
                                StatutCandidature.EN_ATTENTE)
                        .stream()
                        .map(c -> c.getProjetStage().getId())
                        .distinct()
                        .sorted()
                        .toList();

        for (Long projetId : projetsIds) {

            ProjetStage projet = projetStageRepository
                    .findByIdForUpdate(projetId)
                    .orElse(null);

            if (projet != null) {

                traiterProjet(projet);
            }
        }

        return repository
                .findAllByOrderByScoreDescDateCandidatureAsc();
    }

    // 15. Interdire la décision manuelle du RH

    public Candidature changerStatut(    //Interdire la modification manuelle du statut d'une candidature via cette méthode.
            Long id, StatutCandidature statut) {

        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "La décision est prise automatiquement par le système");
    }

    // 16. Classer les candidatures d'un projet

    public List<Candidature> classerCandidatures(Long projetId) {

        List<Candidature> candidatures =
                repository.findByProjetStageId(projetId);

        for (Candidature c : candidatures) {

            c.setScore(calculerScoreInterne(c));

            repository.save(c);
        }

        return candidatures.stream()
                .sorted(
                        Comparator
                                .comparing(
                                        Candidature::getScore,
                                        Comparator.reverseOrder())
                                .thenComparing(
                                        Candidature::getDateCandidature,
                                        Comparator.nullsLast(
                                                Comparator.naturalOrder()))
                                .thenComparing(Candidature::getId)
                )
                .toList();
    }

    // 17. Interdire la modification manuelle du score
//Interdire la modification manuelle du score via cette méthode
    public Candidature modifierScore(Long id, Double score) {

        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Le score est calculé automatiquement");
    }

    // 18. Associer un niveau d'études

    public Candidature associerNiveau(  
            Long candidatureId, Long niveauId) {

        Candidature c = chercherCandidature(candidatureId);

        if (c.getStatut() != StatutCandidature.EN_ATTENTE) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cette candidature a déjà été traitée");
        }

        NiveauEtudes niveau = niveauRepository
                .findById(niveauId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Niveau d'études introuvable"));

        c.setNiveauEtudes(niveau);

        return repository.save(c);
    }

    // 19. Associer une compétence

    public Candidature associerCompetence(
            Long candidatureId, Long competenceId) {

        Candidature c = chercherCandidature(candidatureId);

        if (c.getStatut() != StatutCandidature.EN_ATTENTE) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cette candidature a déjà été traitée");
        }

        Competence competence = competenceRepository
                .findById(competenceId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Compétence introuvable"));

        c.getCompetences().add(competence);

        c.setScore(calculerScoreInterne(c));

        return repository.save(c);
    }

    // 20. Méthode utilitaire

    private Candidature chercherCandidature(Long id) {

        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Candidature introuvable"));
    }
}