package DevTec.Service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import DevTec.Classes.Candidature;
import DevTec.Classes.ConventionStage;
import DevTec.Classes.StatutCandidature;
import DevTec.Repository.CandidatureRepository;
import DevTec.Repository.ConventionStageRepository;

@Service
@Transactional
public class ConventionStageService {

    private final ConventionStageRepository repository;
    private final CandidatureRepository candidatureRepository;

    public ConventionStageService(
            ConventionStageRepository repository,
            CandidatureRepository candidatureRepository) {

        this.repository = repository;
        this.candidatureRepository = candidatureRepository;
    }

    // 1. Ajouter une convention

    public ConventionStage ajouterConvention(ConventionStage c) {

        if (c.getNumero() == null || c.getNumero().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Le numéro de convention est obligatoire");
        }

        if (repository.existsByNumero(c.getNumero())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Ce numéro de convention existe déjà");
        }

        if (c.getCandidature() == null
                || c.getCandidature().getId() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Une candidature est obligatoire");
        }

        Candidature candidature = candidatureRepository
                .findById(c.getCandidature().getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Candidature introuvable"));

        if (candidature.getStatut() != StatutCandidature.ACCEPTEE) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La candidature doit être acceptée");
        }

        if (repository.existsByCandidatureId(candidature.getId())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cette candidature possède déjà une convention de stage");
        }

        c.setId(null);
        c.setCandidature(candidature);

        if (c.getDateCreation() == null) {

            c.setDateCreation(LocalDate.now());
        }

        return repository.save(c);
    }

    // 2. Générer automatiquement une convention

    public ConventionStage genererConventionAutomatique(
            Long candidatureId) {

        // Récupérer la candidature

        Candidature candidature = candidatureRepository
                .findById(candidatureId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Candidature introuvable"));

        // Vérifier que la candidature est acceptée

        if (candidature.getStatut() != StatutCandidature.ACCEPTEE) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La candidature doit être acceptée");
        }

        // Retourner la convention si elle existe déjà

        ConventionStage conventionExistante =
                repository.findByCandidatureId(candidatureId)
                        .orElse(null);

        if (conventionExistante != null) {

            return conventionExistante;
        }

        // Générer automatiquement le numéro

        LocalDate dateCreation = LocalDate.now();

        String numero = "CONV-"
                + dateCreation.getYear()
                + "-"
                + candidatureId;

        // Vérifier l'unicité du numéro

        if (repository.existsByNumero(numero)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Ce numéro de convention existe déjà");
        }

        // Créer la convention

        ConventionStage convention = new ConventionStage();

        convention.setNumero(numero);
        convention.setDateCreation(dateCreation);
        convention.setCandidature(candidature);

        // Enregistrer dans PostgreSQL

        return repository.save(convention);
    }

    // 3. Afficher uniquement les conventions
    // des stagiaires acceptés

    public List<ConventionStage> getAllConventions() {

        return repository.findByCandidatureStatut(
                StatutCandidature.ACCEPTEE
        );
    }

    // 4. Chercher une convention par ID

    public ConventionStage getConventionById(Long id) {

        return repository.findById(id).orElse(null);
    }

    // 5. Modifier une convention

    public ConventionStage modifierConvention(
            Long id, ConventionStage c) {

        ConventionStage ancienne = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Convention introuvable"));

        if (c.getNumero() == null || c.getNumero().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Le numéro de convention est obligatoire");
        }

        if (repository.existsByNumeroAndIdNot(c.getNumero(), id)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Ce numéro de convention est déjà utilisé");
        }

        ancienne.setNumero(c.getNumero());
        ancienne.setDateCreation(c.getDateCreation());

        return repository.save(ancienne);
    }

    // 6. Supprimer une convention

    public void supprimerConvention(Long id) {

        repository.deleteById(id);
    }

    // 7. Associer une candidature

    public ConventionStage associerCandidature(
            Long conventionId, Long candidatureId) {

        ConventionStage convention = repository.findById(conventionId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Convention introuvable"));

        Candidature candidature = candidatureRepository
                .findById(candidatureId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Candidature introuvable"));

        if (candidature.getStatut() != StatutCandidature.ACCEPTEE) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La candidature doit être acceptée");
        }

        if (repository.existsByCandidatureId(candidatureId)
                && (convention.getCandidature() == null
                || !candidatureId.equals(
                        convention.getCandidature().getId()))) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cette candidature possède déjà une convention de stage");
        }

        convention.setCandidature(candidature);

        return repository.save(convention);
    }
}