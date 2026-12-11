
package DevTec.Controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import DevTec.Classes.NiveauEtudes;
import DevTec.Service.NiveauEtudesService;

@RestController
@RequestMapping("/api/niveaux")
public class NiveauEtudesController {

    private final NiveauEtudesService service;

    public NiveauEtudesController(NiveauEtudesService service) {
        this.service = service;
    }

    // 1. Ajouter un niveau
    @PostMapping
    public NiveauEtudes ajouter(@RequestBody NiveauEtudes n) {
        return service.ajouterNiveau(n);
    }

    // 2. Afficher tous les niveaux
    @GetMapping
    public List<NiveauEtudes> afficher() {
        return service.getAllNiveaux();
    }

    // 3. Chercher un niveau par ID
    @GetMapping("/{id}")
    public NiveauEtudes chercherParId(@PathVariable("id") Long id) {
        return service.getNiveauById(id);
    }

    // 4. Modifier un niveau
    @PutMapping("/{id}")
    public NiveauEtudes modifier(
            @PathVariable("id") Long id,
            @RequestBody NiveauEtudes n) {

        return service.modifierNiveau(id, n);
    }

    // 5. Supprimer un niveau
    @DeleteMapping("/{id}")
    public void supprimer(@PathVariable("id") Long id) {
        service.supprimerNiveau(id);
    }
}
