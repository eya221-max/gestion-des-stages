
package DevTec.Service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import DevTec.Classes.ProjetStage;
import DevTec.Classes.Taches;
import DevTec.Repository.ProjetStageRepository;
import DevTec.Repository.TachesRepository;

@Service
public class TachesService {

	private final TachesRepository repository;
	private final ProjetStageRepository projetRepository;
@Autowired
	public TachesService(
	        TachesRepository repository,
	        ProjetStageRepository projetRepository) {
	    this.repository = repository;
	    this.projetRepository = projetRepository;
	}

    // 1. Ajouter une tâche

public Taches ajouterTache(Taches t) {

    if (t.getProjetStage() == null
            || t.getProjetStage().getId() == null) {
        throw new IllegalArgumentException(
                "La tâche doit être associée à un projet");
    }

    Long projetId = t.getProjetStage().getId();

    ProjetStage projet = projetRepository.findById(projetId)
            .orElseThrow(() ->
                    new IllegalArgumentException(
                            "Projet introuvable"));

    t.setProjetStage(projet);

    return repository.save(t);
}

    // 2. Afficher toutes les tâches
    public List<Taches> getAllTaches() {
        return repository.findAll();
    }

    // 3. Chercher une tâche par ID
    public Taches getTacheById(Long id) {
        return repository.findById(id).orElse(null);
    }

    // 4. Modifier une tâche
    public Taches modifierTache(Long id, Taches t) {

        Taches ancienne = repository.findById(id)
                .orElseThrow(() ->
                    new RuntimeException("Tâche introuvable"));

        ancienne.setLibelle(t.getLibelle());

        return repository.save(ancienne);
    }

    // 5. Supprimer une tâche
    public void supprimerTache(Long id) {
        repository.deleteById(id);
    }
}
