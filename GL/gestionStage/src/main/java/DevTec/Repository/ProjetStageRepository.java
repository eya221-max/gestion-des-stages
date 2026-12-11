package DevTec.Repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import DevTec.Classes.ProjetStage;
import jakarta.persistence.LockModeType;

public interface ProjetStageRepository
        extends JpaRepository<ProjetStage, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM ProjetStage p WHERE p.id = :id")
    Optional<ProjetStage> findByIdForUpdate(@Param("id") Long id);
}