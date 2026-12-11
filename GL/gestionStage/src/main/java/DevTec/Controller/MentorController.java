
package DevTec.Controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import DevTec.Classes.Mentor;
import DevTec.Service.MentorService;

@RestController
@RequestMapping("/api/mentors")
public class MentorController {

    private final MentorService service;

    public MentorController(MentorService service) {
        this.service = service;
    }

    // 1. Ajouter un mentor
    @PostMapping
    public Mentor ajouter(@RequestBody Mentor m) {
        return service.ajouterMentor(m);
    }

    // 2. Afficher tous les mentors
    @GetMapping
    public List<Mentor> afficher() {
        return service.getAllMentors();
    }

    // 3. Chercher un mentor par ID
    @GetMapping("/{id}")
    public Mentor chercherParId(@PathVariable("id") Long id) {
        return service.getMentorById(id);
    }

    // 4. Modifier un mentor
    @PutMapping("/{id}")
    public Mentor modifier(
            @PathVariable("id") Long id,
            @RequestBody Mentor m) {

        return service.modifierMentor(id, m);
    }

    // 5. Supprimer un mentor
    @DeleteMapping("/{id}")
    public void supprimer(@PathVariable("id") Long id) {
        service.supprimerMentor(id);
    }

@PutMapping("/{mentorId}/comptes/{compteId}")
public Mentor associerCompte(    // hethi methode torbot mentor bel compte
        @PathVariable("mentorId") Long mentorId,
        @PathVariable("compteId") Long compteId) {

    return service.associerCompte(mentorId, compteId);
}

}
