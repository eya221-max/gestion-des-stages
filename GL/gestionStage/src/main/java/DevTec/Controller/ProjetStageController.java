
package DevTec.Controller;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import DevTec.Classes.ProjetStage;
import DevTec.Service.ProjetStageService;

@RestController
@RequestMapping("/api/projets")
public class ProjetStageController {

    private final ProjetStageService service;

    public ProjetStageController(ProjetStageService service) {
        this.service = service;
    }

    // 1. Ajouter un projet
    @PostMapping
    public ProjetStage ajouter(@RequestBody ProjetStage p) {
        return service.ajouterProjet(p);
    }

    // 2. Afficher tous les projets
    @GetMapping
    public List<ProjetStage> afficher() {
        return service.getAllProjets();
    }

    // 3. Chercher un projet par ID
    @GetMapping("/{id}")
    public ProjetStage chercherParId(@PathVariable("id") Long id) {
        return service.getProjetById(id);
    }

    // 4. Modifier un projet
    @PutMapping("/{id}")
    public ProjetStage modifier(
            @PathVariable("id") Long id,
            @RequestBody ProjetStage p) {

        return service.modifierProjet(id, p);
    }

    // 5. Supprimer un projet
    @DeleteMapping("/{id}")
    public void supprimer(@PathVariable("id") Long id) {
        service.supprimerProjet(id);
    }
    

@PutMapping("/{projetId}/niveaux/{niveauId}")
public ProjetStage associerNiveau(
        @PathVariable("projetId") Long projetId,
        @PathVariable("niveauId") Long niveauId) {

    return service.associerNiveau(projetId, niveauId);
}

@PatchMapping("/{id}/date-limite")
public ProjetStage modifierDateLimite(
        @PathVariable("id") Long id,
        @RequestBody Map<String, LocalDate> body) {

    LocalDate dateLimite = body.get("dateLimite");

    if (dateLimite == null) {
        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "La date limite est obligatoire"
        );
    }

    return service.modifierDateLimite(id, dateLimite);
}


}
