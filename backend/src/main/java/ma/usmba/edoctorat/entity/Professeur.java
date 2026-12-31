package ma.usmba.edoctorat.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "professeur_professeur")
@Getter @Setter @NoArgsConstructor
public class Professeur {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(length = 30)
    private String cin;

    @Column(length = 30)
    private String telProfesseur;

    @Column(length = 200)
    private String pathPhoto;

    @Column(length = 10)
    private String grade;

    @Column(length = 150)
    private String specialite;

    @Column(length = 50)
    private String numSOM;

    @Column(nullable = false)
    private Integer nombreEncadrer;

    @Column(nullable = false)
    private Integer nombreProposer;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "etablissement_id")
    private Etablissement etablissement;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "labo_id")
    private Laboratoire labo;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id")
    private AuthUser user;
}
