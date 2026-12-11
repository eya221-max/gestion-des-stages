package DevTec.Classes;

import com.fasterxml.jackson.annotation.JsonBackReference;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "CompetenceProjet")
@Getter
@Setter
public class CompetenceProjet {

	 @Id 
	 @GeneratedValue(strategy = GenerationType.IDENTITY)
	    private Long id;
	    private Double poids;
	    @JsonBackReference
	    @ManyToOne
	    @JoinColumn(name = "projet_stage_id")
	    private ProjetStage projetStage;
	    
	    @ManyToOne
	    @JoinColumn(name = "competence_id")
	    private Competence competence;
}
