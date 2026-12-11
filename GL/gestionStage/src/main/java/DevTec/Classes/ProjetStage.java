package DevTec.Classes;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;

import com.fasterxml.jackson.annotation.JsonManagedReference;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Setter
@Getter
@NoArgsConstructor
@Entity
@Table(name = "ProjetStage")
public class ProjetStage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String titre;

    private LocalDate dateDebut;

    private LocalDate dateFin;

    private LocalDate dateLimiteCandidature;
    
    @Column(nullable = false)
    private Integer nombrePlaces;

    // Description facultative
    @Column(length = 2000, nullable = true)
    private String description;

    @Column(length = 2000)
    private String objectis;

    @ManyToOne(optional = false)
    @JoinColumn(name = "mentor_id", nullable = false)
    private Mentor mentor;

    @JsonManagedReference
    @OneToMany(
        mappedBy = "projetStage",
        cascade = CascadeType.ALL,
        orphanRemoval = true
    )
    private Set<Taches> taches = new HashSet<>();
    @JsonManagedReference   //Hedhi testa3melha bech tetjaneb boucle infinie lors de la conversion des objets en JSON
    @OneToMany(
        mappedBy = "projetStage",
        cascade = CascadeType.ALL,
        orphanRemoval = true)
    private Set<CompetenceProjet> competences = new HashSet<>();
    @ManyToMany
    @JoinTable(
        name = "projet_stage_niveau",
        joinColumns = @JoinColumn(name = "projet_stage_id"),
        inverseJoinColumns = @JoinColumn(name = "niveau_etudes_id")
    )
    private Set<NiveauEtudes> niveau = new HashSet<>();

}