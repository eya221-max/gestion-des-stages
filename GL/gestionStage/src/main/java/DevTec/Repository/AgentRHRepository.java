
package DevTec.Repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import DevTec.Classes.AgentRH;

public interface AgentRHRepository
        extends JpaRepository<AgentRH, Long> {

	boolean existsByCompteId(Long compteId);

@Query("""
    SELECT COUNT(a) > 0
    FROM AgentRH a
    WHERE a.compte.id = :compteId
      AND a.id <> :agentId
    """)
boolean existeCompteAssocieAUnAutreAgentRH(@Param("compteId") Long compteId,@Param("agentId") Long agentId);


}
