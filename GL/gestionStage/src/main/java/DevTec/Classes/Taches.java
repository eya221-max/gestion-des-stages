package DevTec.Classes;

import com.fasterxml.jackson.annotation.JsonBackReference;

import jakarta.persistence.Column;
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
@Table(name = "Taches")
@Getter
@Setter
public class Taches {

	  @Id
	  @GeneratedValue(strategy = GenerationType.IDENTITY)
	    private Long id;
	    private String libelle;
	    

@JsonBackReference
@ManyToOne(optional = false)
@JoinColumn(name = "projet_stage_id", nullable = false)
private ProjetStage projetStage;


	    
}
