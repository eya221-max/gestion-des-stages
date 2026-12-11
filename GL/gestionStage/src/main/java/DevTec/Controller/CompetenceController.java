
package DevTec.Controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import DevTec.Classes.Competence;
import DevTec.Service.CompetenceService;

@RestController
@RequestMapping("/api/competences")
public class CompetenceController {

    private final CompetenceService service;

    public CompetenceController(CompetenceService service) {
        this.service = service;
    }

    // 1. Ajouter une compétence
    @PostMapping
    public Competence ajouter(@RequestBody Competence c) {
        return service.ajouterCompetence(c);
    }

    // 2. Afficher toutes les compétences
    @GetMapping
    public List<Competence> afficher() {
        return service.getAllCompetences();
    }

    // 3. Chercher une compétence par ID
    @GetMapping("/{id}")
    public Competence chercherParId(@PathVariable("id") Long id) {
        return service.getCompetenceById(id);
    }

    // 4. Modifier une compétence
    @PutMapping("/{id}")
    public Competence modifier(
            @PathVariable("id") Long id,
            @RequestBody Competence c) {

        return service.modifierCompetence(id, c);
    }

    // 5. Supprimer une compétence
    @DeleteMapping("/{id}")
    public void supprimer(@PathVariable("id") Long id) {
        service.supprimerCompetence(id);
    }
}
