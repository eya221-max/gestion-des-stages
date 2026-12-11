
package DevTec.Service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import DevTec.Classes.NiveauEtudes;
import DevTec.Repository.NiveauEtudesRepository;

@Service
public class NiveauEtudesService {

    private final NiveauEtudesRepository repository;
@Autowired
    public NiveauEtudesService(NiveauEtudesRepository repository) {
        this.repository = repository;
    }

    // 1. Ajouter un niveau d'études
    public NiveauEtudes ajouterNiveau(NiveauEtudes n) {
        return repository.save(n);
    }

    // 2. Afficher tous les niveaux
    public List<NiveauEtudes> getAllNiveaux() {
        return repository.findAll();
    }

    // 3. Chercher un niveau par ID
    public NiveauEtudes getNiveauById(Long id) {
        return repository.findById(id).orElse(null);
    }

    // 4. Modifier un niveau d'études
    public NiveauEtudes modifierNiveau(Long id, NiveauEtudes n) {

        NiveauEtudes ancien = repository.findById(id)
                .orElseThrow(() ->
                    new RuntimeException("Niveau d'études introuvable"));

        ancien.setNiveau(n.getNiveau());

        return repository.save(ancien);
    }

    // 5. Supprimer un niveau d'études
    public void supprimerNiveau(Long id) {
        repository.deleteById(id);
    }
}
