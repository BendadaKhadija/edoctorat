package ma.usmba.edoctorat.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "candidat_diplome")
@Getter @Setter @NoArgsConstructor
public class Diplome {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String intitule;

    @Column(length = 500)
    private String type;

    @Column(nullable = false)
    private LocalDate dateCommission;

    @Column(nullable = false, length = 50)
    private String mention;

    @Column(nullable = false)
    private String pays;

    @Column(nullable = false)
    private String etablissement;

    private String specialite;

    @Column(nullable = false)
    private String ville;

    @Column(nullable = false)
    private String province;

    @Column(name = "moyen_generale", nullable = false)
    private Double moyenGenerale;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "candidat_id")
    private Candidat candidat;

    @OneToMany(mappedBy = "diplome", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Annexe> annexes = new ArrayList<>();
}
