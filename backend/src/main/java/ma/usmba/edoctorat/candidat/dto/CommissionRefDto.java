package ma.usmba.edoctorat.candidat.dto;

import ma.usmba.edoctorat.entity.Commission;

/** Commission reduite : ce qu il faut pour afficher une convocation. */
public record CommissionRefDto(Long id, java.time.LocalDate dateCommission,
                               java.time.LocalTime heure, String lieu) {

    public static CommissionRefDto from(Commission c) {
        if (c == null) {
            return null;
        }
        return new CommissionRefDto(c.getId(), c.getDateCommission(), c.getHeure(), c.getLieu());
    }
}