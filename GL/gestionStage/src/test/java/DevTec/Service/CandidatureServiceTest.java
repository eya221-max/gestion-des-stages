package DevTec.Service;

import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import DevTec.Classes.*;

class CandidatureServiceTest {

	   CandidatureService service;
	    Candidature c;
	    Competence java;
	    Competence react;

	    @BeforeEach      //Hedhi annotation t9oul lel JUnit : exécute méthode initialiser() 9bal kol test
	    void initialiser() {

	        service = new CandidatureService(null, null, null, null, null, null);
	   //sna3na projet fictif yotlob deux compétences
	        java = new Competence();
	        java.setId(1L);
	        react = new Competence();
	        react.setId(2L);

	        CompetenceProjet cp1 = new CompetenceProjet();
	        cp1.setCompetence(java);
	        cp1.setPoids(60.0);

	        CompetenceProjet cp2 = new CompetenceProjet();
	        cp2.setCompetence(react);
	        cp2.setPoids(40.0);

	        ProjetStage projet = new ProjetStage();
	        projet.getCompetences().add(cp1);
	        projet.getCompetences().add(cp2);

	        c = new Candidature();
	        c.setProjetStage(projet);
	    }

    @Test
    void testScoreComplet() {

        c.getCompetences().add(java);
        c.getCompetences().add(react);

        double resultat = service.calculerScoreInterne(c);

        assertEquals(100.0, resultat, 0.001);
    }
}