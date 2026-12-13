package ma.usmba.edoctorat.coordonnateur;

import ma.usmba.edoctorat.common.BusinessException;
import ma.usmba.edoctorat.common.OffsetPageRequest;
import ma.usmba.edoctorat.common.PageResponse;
import ma.usmba.edoctorat.entity.FormationDoctorale;
import ma.usmba.edoctorat.pole.dto.InscriptionPoleDto;
import ma.usmba.edoctorat.repository.FormationDoctoraleRepository;
import ma.usmba.edoctorat.repository.InscriptionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** Coordonnateur de formation doctorale : candidats inscrits dans les formations qu'il coordonne. */
@Service
@Transactional(readOnly = true)
public class CoordonnateurService {

    private final FormationDoctoraleRepository formationRepository;
    private final InscriptionRepository inscriptionRepository;

    public CoordonnateurService(FormationDoctoraleRepository formationRepository,
                                InscriptionRepository inscriptionRepository) {
        this.formationRepository = formationRepository;
        this.inscriptionRepository = inscriptionRepository;
    }

    public PageResponse<InscriptionPoleDto> inscrits(Long professeurId, Integer limit, Integer offset) {
        List<Long> formations = formationRepository.findByCoordonnateurId(professeurId).stream()
                .map(FormationDoctorale::getId)
                .toList();
        if (formations.isEmpty()) {
            throw new BusinessException(HttpStatus.FORBIDDEN, "Vous ne coordonnez aucune formation doctorale");
        }
        return PageResponse.of(inscriptionRepository.findBySujetFormationDoctoraleIdIn(formations,
                OffsetPageRequest.of(limit, offset)), InscriptionPoleDto::from);
    }
}
