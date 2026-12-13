package ma.usmba.edoctorat.candidat.dto;

import ma.usmba.edoctorat.entity.Postuler;

/** Une candidature du candidat connecte. */
public record PostulerDto(Long id, String pathFile, SujetDto sujet) {

    public static PostulerDto from(Postuler p) {
        return new PostulerDto(p.getId(), p.getPathFile(), SujetDto.from(p.getSujet()));
    }
}