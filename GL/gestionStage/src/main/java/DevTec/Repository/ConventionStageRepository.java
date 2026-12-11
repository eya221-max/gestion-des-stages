package DevTec.Repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import DevTec.Classes.ConventionStage;
import DevTec.Classes.StatutCandidature;

public interface ConventionStageRepository
        extends JpaRepository<ConventionStage, Long> {

    boolean existsByCandidatureId(Long candidatureId);

    boolean existsByNumero(String numero);

    boolean existsByNumeroAndIdNot(String numero, Long id);

    // Récupérer la convention d'une candidature
    Optional<ConventionStage> findByCandidatureId(Long candidatureId);

    // Récupérer uniquement les conventions des stagiaires acceptés
    List<ConventionStage> findByCandidatureStatut(
            StatutCandidature statut
    );

}