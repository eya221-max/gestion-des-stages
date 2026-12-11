
package DevTec.Controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import DevTec.Classes.ConventionStage;
import DevTec.Service.ConventionStageService;

@RestController
@RequestMapping("/api/conventions")
public class ConventionStageController {

    private final ConventionStageService service;

    public ConventionStageController(ConventionStageService service) {
        this.service = service;
    }

    // 1. Ajouter une convention
    @PostMapping
    public ConventionStage ajouter(
            @RequestBody ConventionStage c) {
        return service.ajouterConvention(c);
    }

    // 2. Afficher toutes les conventions
    @GetMapping
    public List<ConventionStage> afficher() {
        return service.getAllConventions();
    }

    // 3. Chercher une convention par ID
    @GetMapping("/{id}")
    public ConventionStage chercherParId(
            @PathVariable("id") Long id) {
        return service.getConventionById(id);
    }

    // 4. Modifier une convention
    @PutMapping("/{id}")
    public ConventionStage modifier(
            @PathVariable("id") Long id,
            @RequestBody ConventionStage c) {
        return service.modifierConvention(id, c);
    }

    // 5. Supprimer une convention
    @DeleteMapping("/{id}")
    public void supprimer(
            @PathVariable("id") Long id) {
        service.supprimerConvention(id);
    }

@PutMapping("/{conventionId}/candidatures/{candidatureId}")
public ConventionStage associerCandidature(
        @PathVariable("conventionId") Long conventionId,
        @PathVariable("candidatureId") Long candidatureId) {

    return service.associerCandidature(conventionId, candidatureId);
}

    
}
