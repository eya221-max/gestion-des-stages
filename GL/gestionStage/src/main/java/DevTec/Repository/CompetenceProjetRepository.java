
package DevTec.Repository;

import org.springframework.data.jpa.repository.JpaRepository;
import DevTec.Classes.CompetenceProjet;

public interface CompetenceProjetRepository
        extends JpaRepository<CompetenceProjet, Long> {

boolean existsByProjetStageIdAndCompetenceId(Long projetId,Long competenceId);

}
