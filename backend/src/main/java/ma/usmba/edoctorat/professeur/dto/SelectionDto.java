package ma.usmba.edoctorat.professeur.dto;

import java.time.LocalDateTime;
import java.util.List;

public record SelectionDto(Long commissionId,
                           Long sujetId,
                           Boolean verrouillee,
                           List<CandidatSelectionDto> candidats) {

    public record CandidatSelectionDto(Long candidatId,
                                       String cne,
                                       String nom,
                                       String prenom,
                                       Float noteDossier,
                                       String decision,
                                       Boolean selected,
                                       Boolean eligible,
                                       Boolean notificationCreee,
                                       String notificationEtat,
                                       LocalDateTime notificationDate) {
    }
}
