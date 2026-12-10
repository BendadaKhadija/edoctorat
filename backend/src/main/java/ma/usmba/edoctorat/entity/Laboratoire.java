package ma.usmba.edoctorat.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "professeur_laboratoire")
@Getter @Setter @NoArgsConstructor
public class Laboratoire {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nomLaboratoire;

    @Column(columnDefinition = "LONGTEXT")
    private String description;

    @Column(length = 100)
    private String pathImage;

    private String initial;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ced_id")
    private Ced ced;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "directeur_id")
    private Professeur directeur;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "etablissement_id")
    private Etablissement etablissement;
}
