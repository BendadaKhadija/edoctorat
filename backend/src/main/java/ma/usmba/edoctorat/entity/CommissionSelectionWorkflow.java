package ma.usmba.edoctorat.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "professeur_selection_workflow",
        uniqueConstraints = @UniqueConstraint(name = "uk_selection_workflow_commission_sujet",
                columnNames = {"commission_id", "sujet_id"}))
@Getter @Setter @NoArgsConstructor
public class CommissionSelectionWorkflow {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "commission_id")
    private Commission commission;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "sujet_id")
    private Sujet sujet;

    @Column(nullable = false, columnDefinition = "TINYINT(1)")
    private Boolean verrouillee = false;
}
