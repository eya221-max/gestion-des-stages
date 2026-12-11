
package DevTec.Controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import DevTec.Classes.Compte;
import DevTec.Service.CompteService;

@RestController
@RequestMapping("/api/comptes")
public class CompteController {

    private final CompteService service;

    public CompteController(CompteService service) {
        this.service = service;
    }

    // 1. Ajouter un compte
    @PostMapping
    public Compte ajouter(@RequestBody Compte c) {
        return service.ajouterCompte(c);
    }

    // 2. Afficher tous les comptes
    @GetMapping
    public List<Compte> afficher() {
        return service.getAllComptes();
    }

    // 3. Chercher un compte par ID
    @GetMapping("/{id}")
    public Compte chercherParId(@PathVariable("id") Long id) {
        return service.getCompteById(id);
    }

    // 4. Modifier un compte
    @PutMapping("/{id}")
    public Compte modifier(
            @PathVariable("id") Long id,
            @RequestBody Compte c) {
        return service.modifierCompte(id, c);
    }

    // 5. Supprimer un compte
    @DeleteMapping("/{id}")
    public void supprimer(@PathVariable("id") Long id) {
        service.supprimerCompte(id);
    }


@PostMapping("/login")
public Map<String, Object> login(
        @RequestBody Map<String, String> donnees) {

    String login = donnees.get("login");
    String mdp = donnees.get("mdp");

    if (login == null || login.isBlank()
            || mdp == null || mdp.isBlank()) {
        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Login et mot de passe obligatoires"
        );
    }

    Compte compte = service.verifierConnexion(login, mdp);

    if (compte.getRole() == null) {
        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Aucun rôle attribué à ce compte"
        );
    }

    return Map.of(
            "message", "Identifiants valides",
            "id", compte.getId(),
            "login", compte.getLogin(),
            "role", compte.getRole()
    );
}


}
