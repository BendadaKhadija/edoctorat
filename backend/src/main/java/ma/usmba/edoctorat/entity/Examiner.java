package ma.usmba.edoctorat.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "professeur_examiner")
@Getter @Setter @NoArgsConstructor
public class Examiner {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String decision;

    @Column(nullable = false)
    private Float noteDossier;

    @Column(nullable = false)
    private Integer noteEntretien;

    @Column(nullable = false, columnDefinition = "TINYINT(1)")
    private Boolean publier = false;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "commission_id")
    private Commission commission;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "sujet_id")
    private Sujet sujet;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "candidat_id")
    private Candidat candidat;

    @Column(nullable = false, columnDefinition = "TINYINT(1)")
    private Boolean valider = false;
}
