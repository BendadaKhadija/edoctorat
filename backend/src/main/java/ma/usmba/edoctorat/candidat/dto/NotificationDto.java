package ma.usmba.edoctorat.candidat.dto;

import ma.usmba.edoctorat.entity.Notification;

/** Notification : type COMMISSION (convocation) ou RESULTAT. */
/** decision (LP ou LA) : seulement pour un RESULTAT publié ; inscrit : le candidat s'est inscrit à ce sujet. */
public record NotificationDto(Long id, String type, CommissionRefDto commission, SujetDto sujet,
                              String decision, boolean inscrit) {

    public static NotificationDto from(Notification n, String decision, boolean inscrit) {
        return new NotificationDto(
                n.getId(), n.getType(),
                CommissionRefDto.from(n.getCommission()),
                n.getSujet() == null ? null : SujetDto.from(n.getSujet()),
                decision, inscrit);
    }
}