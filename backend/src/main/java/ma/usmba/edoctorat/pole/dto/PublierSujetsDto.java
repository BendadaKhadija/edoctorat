package ma.usmba.edoctorat.pole.dto;

import java.util.List;

/** Corps de PATCH /api/publier-sujets/ : ids à publier ; vide ou absent = tous les sujets non publiés. */
public record PublierSujetsDto(List<Long> ids) {
}
