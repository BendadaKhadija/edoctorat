package ma.usmba.edoctorat.pole.dto;

import ma.usmba.edoctorat.publics.dto.RefDto;

/** Une candidature (candidat_postuler) avec son résultat s'il existe. */
public record CandidatureDto(Long id, CandidatRefDto candidat, RefDto sujet, String professeur,
                             ResultatDto resultat) {
}
