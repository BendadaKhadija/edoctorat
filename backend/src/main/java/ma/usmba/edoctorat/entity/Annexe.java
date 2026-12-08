package ma.usmba.edoctorat.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "candidat_annexe")
@Getter @Setter @NoArgsConstructor
public class Annexe {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String typeAnnexe;

    @Column(nullable = false)
    private String titre;

    @Column(nullable = false, length = 100)
    private String pathFile;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "diplome_id")
    private Diplome diplome;
}
