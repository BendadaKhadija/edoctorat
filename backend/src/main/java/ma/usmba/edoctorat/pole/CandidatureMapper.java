package ma.usmba.edoctorat.pole;

import ma.usmba.edoctorat.entity.Examiner;
import ma.usmba.edoctorat.entity.Postuler;
import ma.usmba.edoctorat.entity.Sujet;
import ma.usmba.edoctorat.pole.dto.CandidatRefDto;
import ma.usmba.edoctorat.pole.dto.CandidatureDto;
import ma.usmba.edoctorat.pole.dto.ResultatDto;
import ma.usmba.edoctorat.publics.dto.RefDto;
import ma.usmba.edoctorat.repository.ExaminerRepository;
import org.springframework.stereotype.Component;

/** Transforme une candidature (Postuler) en CandidatureDto, avec son résultat s'il existe. Utilisé par le pôle et le CED. */
@Component
public class CandidatureMapper {

    private final ExaminerRepository examinerRepository;

    public CandidatureMapper(ExaminerRepository examinerRepository) {
        this.examinerRepository = examinerRepository;
    }

    public CandidatureDto toDto(Postuler p) {
        Sujet sujet = p.getSujet();
        Examiner resultat = examinerRepository
                .findFirstByCandidatIdAndSujetId(p.getCandidat().getId(), sujet.getId()).orElse(null);
        var prof = sujet.getProfesseur().getUser();
        return new CandidatureDto(p.getId(), CandidatRefDto.from(p.getCandidat()),
                new RefDto(sujet.getId(), sujet.getTitre()),
                prof.getFirstName() + " " + prof.getLastName(),
                ResultatDto.from(resultat));
    }
}
