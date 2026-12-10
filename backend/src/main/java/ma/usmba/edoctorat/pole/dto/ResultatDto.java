package ma.usmba.edoctorat.pole.dto;

import ma.usmba.edoctorat.entity.Examiner;

/** Résultat d'un candidat pour un sujet (ligne professeur_examiner). */
public record ResultatDto(Long id, Float noteDossier, Integer noteEntretien, String decision,
                          Boolean valider, Boolean publier) {

    public static ResultatDto from(Examiner e) {
        return e == null ? null : new ResultatDto(e.getId(), e.getNoteDossier(), e.getNoteEntretien(),
                e.getDecision(), e.getValider(), e.getPublier());
    }
}
