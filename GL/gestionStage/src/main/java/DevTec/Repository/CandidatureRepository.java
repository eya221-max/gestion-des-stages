package DevTec.Repository;

import DevTec.Classes.StatutCandidature;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import DevTec.Classes.Candidature;
import DevTec.Classes.StatutCandidature;

public interface CandidatureRepository
        extends JpaRepository<Candidature, Long> {

    // Récupérer toutes les candidatures triées par score
    List<Candidature> findAllByOrderByScoreDescDateCandidatureAsc();

    // Récupérer les candidatures d'un projet
    List<Candidature> findByProjetStageId(Long projetId);

    // Récupérer les candidatures selon leur statut
    List<Candidature> findByStatut(StatutCandidature statut);

    // Compter les candidatures acceptées dans un projet
    long countByProjetStageIdAndStatut(
        Long projetId,
        StatutCandidature statut
    );
 // Récupérer uniquement les candidatures acceptées
 // des projets encadrés par le Mentor connecté
 List<Candidature> findByProjetStageMentorCompteLoginAndStatut(
         String login,
         StatutCandidature statut);
}