
package DevTec.Service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import DevTec.Classes.AgentRH;
import DevTec.Classes.Compte;
import DevTec.Classes.Role;
import DevTec.Repository.AgentRHRepository;
import DevTec.Repository.CompteRepository;
import DevTec.Repository.MentorRepository;

@Service
public class AgentRHService {

    private final AgentRHRepository repository;
    private final CompteRepository compteRepository;
    private final MentorRepository mentorRepository;
@Autowired
public AgentRHService(
        AgentRHRepository repository,
        CompteRepository compteRepository,
        MentorRepository mentorRepository) {

    this.repository = repository;
    this.compteRepository = compteRepository;
    this.mentorRepository = mentorRepository;
}



    // 1. Ajouter un agent RH

    public AgentRH ajouterAgentRH(AgentRH agent) {

    // Empêcher l'association directe à un compte
    agent.setCompte(null);

    return repository.save(agent);
}


    // 2. Afficher tous les agents RH
    public List<AgentRH> getAllAgentsRH() {
        return repository.findAll();
    }

    // 3. Chercher un agent RH par ID
    public AgentRH getAgentRHById(Long id) {
        return repository.findById(id).orElse(null);
    }

    // 4. Modifier un agent RH
    public AgentRH modifierAgentRH(Long id, AgentRH agent) {

        AgentRH ancien = repository.findById(id)
                .orElseThrow(() ->
                    new RuntimeException("Agent RH introuvable"));

        ancien.setNom(agent.getNom());

        return repository.save(ancien);
    }

    // 5. Supprimer un agent RH


public void supprimerAgentRH(Long id) {

    AgentRH agent = repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Agent RH introuvable"
            ));

    if (agent.getCompte() != null) {
        throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Impossible de supprimer un Agent RH associé à un compte"
        );
    }

    repository.deleteById(id);
}


    


public AgentRH associerCompte(Long agentId, Long compteId) {

    AgentRH agent = repository.findById(agentId)
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Agent RH introuvable"
            ));

    Compte compte = compteRepository.findById(compteId)
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Compte introuvable"
            ));

    // 1. Vérifier le rôle du compte
    if (compte.getRole() != Role.AGENT_RH) {
        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Ce compte doit avoir le rôle AGENT_RH"
        );
    }

    // 2. Vérifier XOR : compte déjà associé à un Mentor
    if (mentorRepository.existsByCompteId(compteId)) {
        throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Ce compte est déjà associé à un Mentor"
        );
    }

    // 3. Vérifier OneToOne : compte associé à un autre Agent RH
    if (repository.existeCompteAssocieAUnAutreAgentRH(compteId, agentId)) {
        throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Ce compte est déjà associé à un autre Agent RH"
        );
    }

    // 4. Associer le compte à l'Agent RH
    agent.setCompte(compte);

    return repository.save(agent);
}

    
}
