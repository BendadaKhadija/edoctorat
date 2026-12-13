package ma.usmba.edoctorat.candidat;

import ma.usmba.edoctorat.candidat.dto.CandidatInfoDto;
import ma.usmba.edoctorat.candidat.dto.DiplomeDto;
import ma.usmba.edoctorat.candidat.dto.NotificationDto;
import ma.usmba.edoctorat.candidat.dto.PostulerDto;
import ma.usmba.edoctorat.candidat.dto.SujetDto;
import ma.usmba.edoctorat.common.PageResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Espace candidat. */
@RestController
@RequestMapping("/api")
public class CandidatController {

    private final CandidatService candidatService;

    public CandidatController(CandidatService candidatService) {
        this.candidatService = candidatService;
    }

    @GetMapping("/candidat-info/")
    public CandidatInfoDto mesInfos() {
        return candidatService.mesInfos();
    }

    @GetMapping("/get-published-subjects/")
    public PageResponse<SujetDto> sujetsPublies(@RequestParam(required = false) Integer limit,
                                                @RequestParam(required = false) Integer offset,
                                                @RequestParam(required = false) Long formationDoctorale) {
        return candidatService.sujetsPublies(limit, offset, formationDoctorale);
    }

    @GetMapping("/candidat-parcours/")
    public List<DiplomeDto> monParcours() {
        return candidatService.monParcours();
    }

    @GetMapping("/candidat-postules/")
    public List<PostulerDto> mesCandidatures() {
        return candidatService.mesCandidatures();
    }

    @GetMapping("/get-candidat-notifications/")
    public List<NotificationDto> mesNotifications() {
        return candidatService.mesNotifications();
    }
}