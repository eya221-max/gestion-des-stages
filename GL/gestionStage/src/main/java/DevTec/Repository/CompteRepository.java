
package DevTec.Repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import DevTec.Classes.Compte;

public interface CompteRepository
        extends JpaRepository<Compte, Long> {

Optional<Compte> findByLogin(String login);
boolean existsByLogin(String login);


}
