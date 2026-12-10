package ma.usmba.edoctorat.publics.dto;

import java.util.List;

/** Configuration générale : nombre maximum de sujets par candidat et périodes du calendrier. */
public record BaseConfigDto(int maxSujetPostuler, List<CalendrierDto> calendrier) {
}
