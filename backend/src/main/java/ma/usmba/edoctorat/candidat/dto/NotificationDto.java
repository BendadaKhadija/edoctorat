package ma.usmba.edoctorat.candidat.dto;

import ma.usmba.edoctorat.entity.Notification;

/** Notification : type COMMISSION (convocation) ou RESULTAT. */
public record NotificationDto(Long id, String type, CommissionRefDto commission, SujetDto sujet) {

    public static NotificationDto from(Notification n) {
        return new NotificationDto(
                n.getId(), n.getType(),
                CommissionRefDto.from(n.getCommission()),
                n.getSujet() == null ? null : SujetDto.from(n.getSujet()));
    }
}