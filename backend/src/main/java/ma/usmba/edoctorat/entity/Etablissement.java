package ma.usmba.edoctorat.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "professeur_etablissement")
@Getter @Setter @NoArgsConstructor
public class Etablissement {

    @Id
    @Column(length = 10)
    private String idEtablissement;

    @Column(nullable = false)
    private String nomEtablissement;
}
