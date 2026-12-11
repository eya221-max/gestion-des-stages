
package DevTec.Service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import DevTec.Classes.Competence;
import DevTec.Classes.CompetenceProjet;
import DevTec.Classes.ProjetStage;
import DevTec.Repository.CompetenceProjetRepository;
import DevTec.Repository.CompetenceRepository;
import DevTec.Repository.ProjetStageRepository;

@Service
public class CompetenceProjetService {


private final CompetenceProjetRepository repository;
private final ProjetStageRepository projetRepository;
private final CompetenceRepository competenceRepository;

public CompetenceProjetService(
        CompetenceProjetRepository repository,
        ProjetStageRepository projetRepository,
        CompetenceRepository competenceRepository) {

    this.repository = repository;
    this.projetRepository = projetRepository;
    this.competenceRepository = competenceRepository;
}


    // 1. Ajouter une compétence à un projet

public CompetenceProjet ajouterCompetenceProjet(CompetenceProjet cp) {

    // Vérifier que le projet est renseigné
    if (cp.getProjetStage() == null
            || cp.getProjetStage().getId() == null) {
        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Le projet est obligatoire"
        );
    }

    // Vérifier que la compétence est renseignée
    if (cp.getCompetence() == null
            || cp.getCompetence().getId() == null) {
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"La compétence est obligatoire");
    }

    // Chercher le projet dans PostgreSQL
    ProjetStage projet = projetRepository
            .findById(cp.getProjetStage().getId())
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Projet introuvable"
            ));

    // Chercher la compétence dans PostgreSQL
    Competence competence = competenceRepository
            .findById(cp.getCompetence().getId())
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Compétence introuvable"
            ));

    // Associer les objets existants
    cp.setProjetStage(projet);
    cp.setCompetence(competence);
    

if (repository.existsByProjetStageIdAndCompetenceId(
        projet.getId(),
        competence.getId())) {

    throw new ResponseStatusException(
            HttpStatus.CONFLICT,
            "Cette compétence est déjà associée à ce projet"
    );
}

if (cp.getPoids() == null || cp.getPoids() < 0) {
    throw new ResponseStatusException(
            HttpStatus.BAD_REQUEST,
            "Le poids doit être positif ou nul"
    );
}


    return repository.save(cp);
}


    // 2. Afficher toutes les associations
    public List<CompetenceProjet> getAllCompetencesProjets() {
        return repository.findAll();
    }

    // 3. Chercher une association par ID
    public CompetenceProjet getCompetenceProjetById(Long id) {
        return repository.findById(id).orElse(null);
    }

    // 4. Modifier une association

public CompetenceProjet modifierCompetenceProjet(
        Long id, CompetenceProjet cp) {

    CompetenceProjet ancienne = repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Compétence projet introuvable"
            ));

    // Vérifier que le poids est valide
    if (cp.getPoids() == null || cp.getPoids() < 0) {
        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Le poids doit être positif ou nul"
        );
    }

    // Modifier uniquement le poids
    ancienne.setPoids(cp.getPoids());

    return repository.save(ancienne);
}


    // 5. Supprimer une association
    public void supprimerCompetenceProjet(Long id) {
        repository.deleteById(id);
    }
}
