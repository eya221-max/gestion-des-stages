
package DevTec.Service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import DevTec.Classes.Competence;
import DevTec.Repository.CompetenceRepository;

@Service
public class CompetenceService {

    private final CompetenceRepository repository;
@Autowired
    public CompetenceService(CompetenceRepository repository) {
        this.repository = repository;
    }

    // 1. Ajouter une compétence
    public Competence ajouterCompetence(Competence c) {
        return repository.save(c);
    }

    // 2. Afficher toutes les compétences
    public List<Competence> getAllCompetences() {
        return repository.findAll();
    }

    // 3. Chercher une compétence par ID
    public Competence getCompetenceById(Long id) {
        return repository.findById(id).orElse(null);
    }

    // 4. Modifier une compétence
    public Competence modifierCompetence(Long id, Competence c) {

        Competence ancienne = repository.findById(id)
                .orElseThrow(() ->
                    new RuntimeException("Compétence introuvable"));

        ancienne.setLibelle(c.getLibelle());

        return repository.save(ancienne);
    }

    // 5. Supprimer une compétence
    public void supprimerCompetence(Long id) {
        repository.deleteById(id);
    }
}
