package DevTec.Service;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class CandidatureScheduler {

    private final CandidatureService candidatureService;

    public CandidatureScheduler(
            CandidatureService candidatureService) {

        this.candidatureService = candidatureService;
    }

    @Scheduled(fixedDelay = 60000)  // hethi ma3neha T9oul lel Spring Boot bech yexecuti méthode automatiquement et périodiquement.
    public void traitementAutomatique() {

        candidatureService.traiterCandidatures();
    }
}