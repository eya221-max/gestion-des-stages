package DevTec.Classes;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "Candidature")
@Getter
@Setter
public class Candidature {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nomCandidat;

    private String email;

    private LocalDate dateCandidature;

    @Enumerated(EnumType.STRING)
    private StatutCandidature statut;

    private Double score;

    // Motif du refus automatique
    @Column(length = 500)
    private String motifRefus;

    @ManyToOne(optional = false)
    @JoinColumn(name = "projet_stage_id", nullable = false)
    private ProjetStage projetStage;

    @ManyToMany
    @JoinTable(
        name = "candidature_competence",
        joinColumns = @JoinColumn(name = "candidatures_id"),
        inverseJoinColumns = @JoinColumn(name = "competences_id")
    )
    private Set<Competence> competences = new HashSet<>();

    @ManyToOne(optional = false)
    @JoinColumn(name = "niveau_etudes_id", nullable = false)
    private NiveauEtudes niveauEtudes;

}