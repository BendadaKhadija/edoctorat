package ma.usmba.edoctorat.pole.dto;

import ma.usmba.edoctorat.entity.Inscription;
import ma.usmba.edoctorat.publics.dto.RefDto;

import java.time.LocalDate;

public record InscriptionPoleDto(Long id, CandidatRefDto candidat, RefDto sujet,
                                 LocalDate dateDiposeDossier, String remarque, Boolean valider) {

    public static InscriptionPoleDto from(Inscription i) {
        return new InscriptionPoleDto(i.getId(), CandidatRefDto.from(i.getCandidat()),
                new RefDto(i.getSujet().getId(), i.getSujet().getTitre()),
                i.getDateDiposeDossier(), i.getRemarque(), i.getValider());
    }
}
