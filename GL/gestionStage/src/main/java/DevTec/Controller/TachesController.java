
package DevTec.Controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import DevTec.Classes.Taches;
import DevTec.Service.TachesService;

@RestController
@RequestMapping("/api/taches")
public class TachesController {

    private final TachesService service;

    public TachesController(TachesService service) {
        this.service = service;
    }

    // 1. Ajouter une tâche
    @PostMapping
    public Taches ajouter(@RequestBody Taches t) {
        return service.ajouterTache(t);
    }

    // 2. Afficher toutes les tâches
    @GetMapping
    public List<Taches> afficher() {
        return service.getAllTaches();
    }

    // 3. Chercher une tâche par ID
    @GetMapping("/{id}")
    public Taches chercherParId(@PathVariable("id") Long id) {
        return service.getTacheById(id);
    }

    // 4. Modifier une tâche
    @PutMapping("/{id}")
    public Taches modifier(
            @PathVariable("id") Long id,
            @RequestBody Taches t) {

        return service.modifierTache(id, t);
    }

    // 5. Supprimer une tâche
    @DeleteMapping("/{id}")
    public void supprimer(@PathVariable("id") Long id) {
        service.supprimerTache(id);
    }
}
