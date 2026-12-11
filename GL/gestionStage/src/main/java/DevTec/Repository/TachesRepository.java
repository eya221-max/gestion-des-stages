
package DevTec.Repository;

import org.springframework.data.jpa.repository.JpaRepository;
import DevTec.Classes.Taches;

public interface TachesRepository
        extends JpaRepository<Taches, Long> {

}
