
package DevTec.Service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import DevTec.Classes.Compte;
import DevTec.Classes.Mentor;
import DevTec.Classes.Role;
import DevTec.Repository.AgentRHRepository;
import DevTec.Repository.CompteRepository;
import DevTec.Repository.MentorRepository;

@Service
public class MentorService {

    private final MentorRepository repository;
    private final CompteRepository compteRepository;
    private final AgentRHRepository agentRHRepository;
@Autowired
public MentorService(
        MentorRepository repository,
        CompteRepository compteRepository,
        AgentRHRepository agentRHRepository) {

    this.repository = repository;
    this.compteRepository = compteRepository;
    this.agentRHRepository = agentRHRepository;
}


    // 1. Ajouter un mentor

public Mentor ajouterMentor(Mentor m) {

    // Création du mentor sans association directe à un compte
    m.setCompte(null);

    return repository.save(m);
}


    // 2. Afficher tous les mentors
    public List<Mentor> getAllMentors() {
        return repository.findAll();
    }

    // 3. Chercher un mentor par ID
    public Mentor getMentorById(Long id) {
        return repository.findById(id).orElse(null);
    }

    // 4. Modifier un mentor
    public Mentor modifierMentor(Long id, Mentor m) {

        Mentor ancien = repository.findById(id)
                .orElseThrow(() ->
                    new RuntimeException("Mentor introuvable"));

        ancien.setNom(m.getNom());
        ancien.setSpecialite(m.getSpecialite());

        return repository.save(ancien);
    }

    // 5. Supprimer un mentor

public void supprimerMentor(Long id) {

    if (!repository.existsById(id)) {
        throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Mentor introuvable"
        );
    }

    if (repository.existeProjetsPourMentor(id)) {
        throw new ResponseStatusException(HttpStatus.CONFLICT,"Ce mentor possède des projets de stage");
    }

Mentor mentor = repository.findById(id)
        .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Mentor introuvable"
        ));

if (mentor.getCompte() != null) {
    throw new ResponseStatusException(
            HttpStatus.CONFLICT,
            "Impossible de supprimer un mentor associé à un compte"
    );
}

    repository.deleteById(id);
}



public Mentor associerCompte(Long mentorId, Long compteId) {

    Mentor mentor = repository.findById(mentorId)
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Mentor introuvable"
            ));

    Compte compte = compteRepository.findById(compteId)
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Compte introuvable"
            ));

    // Vérifier que le rôle du compte est MENTOR
    if (compte.getRole() != Role.MENTOR) {
        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Ce compte doit avoir le rôle MENTOR"
        );
    }

    // Vérifier XOR : compte déjà associé à un Agent RH
    if (agentRHRepository.existsByCompteId(compteId)) {
        throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Ce compte est déjà associé à un Agent RH"
        );
    }

    // Vérifier si le compte appartient à un autre Mentor
    if (repository.existeCompteAssocieAUnAutreMentor(compteId, mentorId)) {
        throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Ce compte est déjà associé à un autre Mentor"
        );
    }

    mentor.setCompte(compte);

    return repository.save(mentor);
}


}
