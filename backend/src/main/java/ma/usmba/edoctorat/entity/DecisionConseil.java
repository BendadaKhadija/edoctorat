package ma.usmba.edoctorat.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

/** Décision du conseil qui valide une liste (LP ou LA) avant sa publication par le pôle. */
@Entity
@Table(name = "directeur_pole_decision_conseil")
@Getter @Setter @NoArgsConstructor
public class DecisionConseil {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private LocalDate dateConseil;

    @Column(nullable = false, length = 100)
    private String reference;

    /** LP (liste principale) ou LA (liste d'attente), comme Decision. */
    @Column(nullable = false, length = 10)
    private String liste;

    @Column(columnDefinition = "LONGTEXT")
    private String observation;

    @Column(nullable = false)
    private LocalDateTime dateSaisie;
}
