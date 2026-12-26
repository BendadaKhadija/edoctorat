package ma.usmba.edoctorat.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "professeur_selection",
        uniqueConstraints = @UniqueConstraint(name = "uk_selection_commission_sujet_candidat",
                columnNames = {"commission_id", "sujet_id", "candidat_id"}))
@Getter @Setter @NoArgsConstructor
public class CommissionSelection {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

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
    private Boolean selected = false;

    @Column(nullable = false, columnDefinition = "TINYINT(1)")
    private Boolean verrouillee = false;

    @Column(name = "notification_envoyee", nullable = false, columnDefinition = "TINYINT(1)")
    private Boolean notificationCreee = false;

    @Column(name = "notification_date")
    private LocalDateTime notificationDate;

    @Column(name = "notification_etat", length = 30)
    private String notificationEtat;
}
