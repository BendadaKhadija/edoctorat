package ma.usmba.edoctorat.candidat.dto;

import java.util.List;

/** Dossier complet d un candidat, consulte par les professeurs et les commissions. */
public record CandidatProfileDto(CandidatInfoDto candidat, List<DiplomeDto> diplomes) {
}