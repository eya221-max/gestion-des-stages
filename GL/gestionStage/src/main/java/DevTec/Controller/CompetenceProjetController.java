
package DevTec.Controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import DevTec.Classes.CompetenceProjet;
import DevTec.Service.CompetenceProjetService;

@RestController
@RequestMapping("/api/competences-projets")
public class CompetenceProjetController {

    private final CompetenceProjetService service;

    public CompetenceProjetController(CompetenceProjetService service) {
        this.service = service;
    }

    // 1. Ajouter une association
    @PostMapping
    public CompetenceProjet ajouter(
            @RequestBody CompetenceProjet cp) {
        return service.ajouterCompetenceProjet(cp);
    }

    // 2. Afficher toutes les associations
    @GetMapping
    public List<CompetenceProjet> afficher() {
        return service.getAllCompetencesProjets();
    }

    // 3. Chercher une association par ID
    @GetMapping("/{id}")
    public CompetenceProjet chercherParId(
            @PathVariable("id") Long id) {
        return service.getCompetenceProjetById(id);
    }

    // 4. Modifier le poids
    @PutMapping("/{id}")
    public CompetenceProjet modifier(
            @PathVariable("id") Long id,
            @RequestBody CompetenceProjet cp) {
        return service.modifierCompetenceProjet(id, cp);
    }

    // 5. Supprimer une association
    @DeleteMapping("/{id}")
    public void supprimer(@PathVariable("id") Long id) {
        service.supprimerCompetenceProjet(id);
    }
}
