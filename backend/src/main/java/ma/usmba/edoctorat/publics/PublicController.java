package ma.usmba.edoctorat.publics;

import ma.usmba.edoctorat.common.PageResponse;
import ma.usmba.edoctorat.publics.dto.BaseConfigDto;
import ma.usmba.edoctorat.publics.dto.CalendrierDto;
import ma.usmba.edoctorat.publics.dto.FormationDoctoraleDto;
import ma.usmba.edoctorat.publics.dto.LaboratoireDto;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Endpoints publics : formations, laboratoires, calendrier, configuration. */
@RestController
@RequestMapping("/api")
public class PublicController {

    private final PublicService publicService;

    public PublicController(PublicService publicService) {
        this.publicService = publicService;
    }

    @GetMapping("/formation-doctorale/")
    public PageResponse<FormationDoctoraleDto> formations(@RequestParam(required = false) Integer limit,
                                                          @RequestParam(required = false) Integer offset) {
        return publicService.formations(limit, offset);
    }

    @GetMapping("/get_labo_candidat/")
    public PageResponse<LaboratoireDto> laboratoires(@RequestParam(required = false) Integer limit,
                                                     @RequestParam(required = false) Integer offset) {
        return publicService.laboratoires(limit, offset);
    }

    @GetMapping("/get-calendrier/")
    public List<CalendrierDto> calendrier() {
        return publicService.calendrier();
    }

    @GetMapping("/get-base-config/")
    public BaseConfigDto baseConfig() {
        return publicService.baseConfig();
    }
}
