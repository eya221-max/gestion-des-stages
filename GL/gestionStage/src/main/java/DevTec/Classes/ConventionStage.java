package DevTec.Classes;

import java.time.LocalDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "ConventionStage")
@Getter
@Setter
public class ConventionStage {

	  @Id
	  @GeneratedValue(strategy = GenerationType.IDENTITY)
	    private Long id;
	    @Column(nullable = false, unique = true)
	    private String numero;
	    private LocalDate dateCreation;
	    
	    @OneToOne
	    @JoinColumn(name = "candidature_id")
	    private Candidature candidature;
}
