package ma.usmba.edoctorat.publics;

import ma.usmba.edoctorat.common.OffsetPageRequest;
import ma.usmba.edoctorat.common.PageResponse;
import ma.usmba.edoctorat.publics.dto.BaseConfigDto;
import ma.usmba.edoctorat.publics.dto.CalendrierDto;
import ma.usmba.edoctorat.publics.dto.FormationDoctoraleDto;
import ma.usmba.edoctorat.publics.dto.LaboratoireDto;
import ma.usmba.edoctorat.repository.CalendrierRepository;
import ma.usmba.edoctorat.repository.FormationDoctoraleRepository;
import ma.usmba.edoctorat.repository.LaboratoireRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class PublicService {

    private final FormationDoctoraleRepository formationRepository;
    private final LaboratoireRepository laboratoireRepository;
    private final CalendrierRepository calendrierRepository;
    private final int maxSujetPostuler;

    public PublicService(FormationDoctoraleRepository formationRepository,
                         LaboratoireRepository laboratoireRepository,
                         CalendrierRepository calendrierRepository,
                         @Value("${app.max-sujet-postuler:3}") int maxSujetPostuler) {
        this.formationRepository = formationRepository;
        this.laboratoireRepository = laboratoireRepository;
        this.calendrierRepository = calendrierRepository;
        this.maxSujetPostuler = maxSujetPostuler;
    }

    public PageResponse<FormationDoctoraleDto> formations(Integer limit, Integer offset) {
        return PageResponse.of(formationRepository.findAll(OffsetPageRequest.of(limit, offset)),
                FormationDoctoraleDto::from);
    }

    public PageResponse<LaboratoireDto> laboratoires(Integer limit, Integer offset) {
        return PageResponse.of(laboratoireRepository.findAll(OffsetPageRequest.of(limit, offset)),
                LaboratoireDto::from);
    }

    public List<CalendrierDto> calendrier() {
        return calendrierRepository.findAll(Sort.by("dateDebut")).stream().map(CalendrierDto::from).toList();
    }

    public BaseConfigDto baseConfig() {
        return new BaseConfigDto(maxSujetPostuler, calendrier());
    }
}
