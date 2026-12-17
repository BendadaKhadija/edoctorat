package ma.usmba.edoctorat.candidat.dto;

import ma.usmba.edoctorat.entity.Inscription;

import java.time.LocalDate;

/** L inscription du candidat sur le sujet qu il a choisi. */
public record InscriptionDto(Long id, LocalDate dateDiposeDossier, Boolean valider,
                             String remarque, SujetDto sujet) {

    public static InscriptionDto from(Inscription i) {
        return new InscriptionDto(
                i.getId(), i.getDateDiposeDossier(), i.getValider(),
                i.getRemarque(), SujetDto.from(i.getSujet()));
    }
}