
package DevTec.Controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import DevTec.Classes.AgentRH;
import DevTec.Service.AgentRHService;

@RestController
@RequestMapping("/api/agents-rh")
public class AgentRHController {

    private final AgentRHService service;

    public AgentRHController(AgentRHService service) {
        this.service = service;
    }

    // 1. Ajouter un agent RH
    @PostMapping
    public AgentRH ajouter(@RequestBody AgentRH agent) {
        return service.ajouterAgentRH(agent);
    }

    // 2. Afficher tous les agents RH
    @GetMapping
    public List<AgentRH> afficher() {
        return service.getAllAgentsRH();
    }

    // 3. Chercher un agent RH par ID
    @GetMapping("/{id}")
    public AgentRH chercherParId(@PathVariable("id") Long id) {
        return service.getAgentRHById(id);
    }

    // 4. Modifier un agent RH
    @PutMapping("/{id}")
    public AgentRH modifier(
            @PathVariable("id") Long id,
            @RequestBody AgentRH agent) {

        return service.modifierAgentRH(id, agent);
    }

    // 5. Supprimer un agent RH
    @DeleteMapping("/{id}")
    public void supprimer(@PathVariable("id") Long id) {
        service.supprimerAgentRH(id);
    }
    

@PutMapping("/{agentId}/comptes/{compteId}")
public AgentRH associerCompte(   // hethi methode bech torbot agentRH bel compte 
        @PathVariable("agentId") Long agentId,
        @PathVariable("compteId") Long compteId) {

    return service.associerCompte(agentId, compteId);
}

}
