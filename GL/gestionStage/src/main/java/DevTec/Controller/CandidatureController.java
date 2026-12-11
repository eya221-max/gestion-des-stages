package DevTec.Controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import DevTec.Classes.Candidature;
import DevTec.Classes.StatutCandidature;
import DevTec.Service.CandidatureService;

@RestController
@RequestMapping("/api/candidatures")
public class CandidatureController {

    private final CandidatureService service;

    public CandidatureController(CandidatureService service) {
        this.service = service;
    }

    // 1. Ajouter une candidature avec calcul automatique du score

    @PostMapping
    public Candidature ajouter(@RequestBody Candidature c) {

        return service.ajouterCandidature(c);
    }

    // 2. Afficher toutes les candidatures triées par score

    @GetMapping
    public List<Candidature> afficher() {

        return service.getAllCandidatures();
    }
 // 12. Afficher les stagiaires acceptés du Mentor connecté
    @GetMapping("/mes-stagiaires")
    public List<Candidature> mesStagiaires() {

        return service.getMesStagiaires();
    }

    // 3. Chercher une candidature par ID

    @GetMapping("/{id}")
    public Candidature chercherParId(
            @PathVariable("id") Long id) {

        return service.getCandidatureById(id);
    }

    // 4. Modifier une candidature

    @PutMapping("/{id}")
    public Candidature modifier(
            @PathVariable("id") Long id,
            @RequestBody Candidature c) {

        return service.modifierCandidature(id, c);
    }

    // 5. Supprimer une candidature

    @DeleteMapping("/{id}")
    public void supprimer(@PathVariable("id") Long id) {

        service.supprimerCandidature(id);
    }

    // 6. Changer le statut avec vérification

    @PutMapping("/{id}/statut")
    public Candidature changerStatut(
            @PathVariable("id") Long id,
            @RequestParam("statut") StatutCandidature statut) {

        return service.changerStatut(id, statut);
    }

    // 7. Associer un niveau d'études

    @PutMapping("/{candidatureId}/niveaux/{niveauId}")
    public Candidature associerNiveau(
            @PathVariable("candidatureId") Long candidatureId,
            @PathVariable("niveauId") Long niveauId) {

        return service.associerNiveau(candidatureId, niveauId);
    }

    // 8. Associer une compétence

    @PutMapping("/{candidatureId}/competences/{competenceId}")
    public Candidature associerCompetence(
            @PathVariable("candidatureId") Long candidatureId,
            @PathVariable("competenceId") Long competenceId) {

        return service.associerCompetence(
                candidatureId, competenceId);
    }

    // 9. Recalculer automatiquement le score

    @PutMapping("/{id}/calcul-score")
    public Double calculerScore(
            @PathVariable("id") Long id) {

        return service.calculerScore(id);
    }

    // 10. Classer les candidatures d'un projet

    @GetMapping("/classement/{projetId}")
    public List<Candidature> classerCandidatures(
            @PathVariable("projetId") Long projetId) {

        return service.classerCandidatures(projetId);
    }

    // 11. Traitement des candidatures

    @PostMapping("/traitement-automatique")
    public List<Candidature> traiterCandidatures() {

        return service.traiterCandidatures();
    }
}