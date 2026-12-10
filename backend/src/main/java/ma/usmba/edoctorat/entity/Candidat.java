package ma.usmba.edoctorat.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Table(name = "candidat_candidat")
@Getter @Setter @NoArgsConstructor
public class Candidat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 30)
    private String cne;

    @Column(nullable = false, length = 30)
    private String cin;

    private String nomCandidatAr;

    private String prenomCandidatAr;

    @Column(nullable = false, columnDefinition = "LONGTEXT")
    private String adresse;

    @Column(columnDefinition = "LONGTEXT")
    private String adresseAr;

    @Column(length = 20)
    private String sexe;

    @Column(nullable = false)
    private String villeDeNaissance;

    private String villeDeNaissanceAr;

    @Column(nullable = false)
    private String ville;

    @Column(nullable = false)
    private LocalDate dateDeNaissance;

    @Column(length = 30)
    private String typeDeHandiCape;

    private String academie;

    @Column(length = 30)
    private String telCandidat;

    @Column(length = 100)
    private String pathCv;

    @Column(length = 100)
    private String pathPhoto;

    private Integer etatDossier;

    @Column(name = "situation_familiale", length = 50)
    private String situationFamiliale;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "pays_id")
    private Pays pays;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id")
    private AuthUser user;

    @Column(nullable = false, columnDefinition = "TINYINT(1)")
    private Boolean fonctionaire = false;
}
