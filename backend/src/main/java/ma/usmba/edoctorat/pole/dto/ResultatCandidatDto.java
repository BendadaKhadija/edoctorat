package ma.usmba.edoctorat.pole.dto;

import ma.usmba.edoctorat.entity.Examiner;
import ma.usmba.edoctorat.publics.dto.RefDto;

/** Résultat d'évaluation d'un candidat pour un sujet. */
public record ResultatCandidatDto(Long id, CandidatRefDto candidat, RefDto sujet,
                             Float noteDossier, Integer noteEntretien,
                             Integer noteEcrite, String langueDossier, String langueEntretien,
                             String decision, Boolean valider, Boolean publier) {

    public static ResultatCandidatDto from(Examiner e) {
        return new ResultatCandidatDto(e.getId(), CandidatRefDto.from(e.getCandidat()),
                new RefDto(e.getSujet().getId(), e.getSujet().getTitre()),
                e.getNoteDossier(), e.getNoteEntretien(), e.getNoteEcrite(),
                e.getLangueDossier(), e.getLangueEntretien(),
                e.getDecision(), e.getValider(), e.getPublier());
    }
}
