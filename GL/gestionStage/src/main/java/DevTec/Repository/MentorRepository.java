package DevTec.Repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import DevTec.Classes.Mentor;

public interface MentorRepository
        extends JpaRepository<Mentor, Long> {

    boolean existsByCompteId(Long compteId);

    // Récupérer le mentor à partir du login du compte connecté
    Optional<Mentor> findByCompteLogin(String login);

    @Query("""
        SELECT COUNT(m) > 0
        FROM Mentor m
        WHERE m.compte.id = :compteId
          AND m.id <> :mentorId
        """)
    boolean existeCompteAssocieAUnAutreMentor(
            @Param("compteId") Long compteId,
            @Param("mentorId") Long mentorId
    );

    @Query("""
        SELECT COUNT(p) > 0
        FROM ProjetStage p
        WHERE p.mentor.id = :mentorId
        """)
    boolean existeProjetsPourMentor(
            @Param("mentorId") Long mentorId
    );

}