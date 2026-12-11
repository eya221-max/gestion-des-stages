package DevTec.Repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import DevTec.Classes.Competence;

public interface CompetenceRepository
        extends JpaRepository<Competence, Long> {

    Optional<Competence> findByLibelleIgnoreCase(String libelle);

}