package ma.usmba.edoctorat.professeur;

import jakarta.validation.Valid;
import ma.usmba.edoctorat.commission.dto.CommissionDto;
import ma.usmba.edoctorat.common.PageResponse;
import ma.usmba.edoctorat.pole.dto.CandidatureDto;
import ma.usmba.edoctorat.pole.dto.InscriptionPoleDto;
import ma.usmba.edoctorat.pole.dto.ResultatCandidatDto;
import ma.usmba.edoctorat.professeur.dto.ExaminerRequest;
import ma.usmba.edoctorat.professeur.dto.SujetDto;
import ma.usmba.edoctorat.professeur.dto.SujetRequest;
import ma.usmba.edoctorat.publics.dto.ProfesseurRefDto;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@PreAuthorize("hasRole('PROFESSEUR')")
public class ProfesseurController {

    private final ProfesseurService service;

    public ProfesseurController(ProfesseurService service) {
        this.service = service;
    }

    @GetMapping("/sujets/")
    public PageResponse<SujetDto> sujets(@RequestParam(required = false) Integer limit,
                                         @RequestParam(required = false) Integer offset) {
        return service.sujets(limit, offset);
    }

    @PostMapping("/sujets/")
    @ResponseStatus(HttpStatus.CREATED)
    public SujetDto creerSujet(@Valid @RequestBody SujetRequest request) {
        return service.creerSujet(request);
    }

    @GetMapping("/sujets/{id}/")
    public SujetDto sujet(@PathVariable Long id) {
        return service.sujet(id);
    }

    @PutMapping("/sujets/{id}/")
    public SujetDto modifierSujet(@PathVariable Long id, @Valid @RequestBody SujetRequest request) {
        return service.modifierSujet(id, request);
    }

    @DeleteMapping("/sujets/{id}/")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimerSujet(@PathVariable Long id) {
        service.supprimerSujet(id);
    }

    @GetMapping("/get-professeurs/")
    public PageResponse<ProfesseurRefDto> professeurs(@RequestParam(required = false) Integer limit,
                                                      @RequestParam(required = false) Integer offset) {
        return service.professeurs(limit, offset);
    }

    @GetMapping("/participant/")
    public PageResponse<CommissionDto> commissions(@RequestParam(required = false) Integer limit,
                                                   @RequestParam(required = false) Integer offset) {
        return service.commissions(limit, offset);
    }

    @GetMapping("/get-professeur-candidats/")
    public PageResponse<CandidatureDto> candidats(@RequestParam(required = false) Integer limit,
                                                  @RequestParam(required = false) Integer offset) {
        return service.candidats(limit, offset);
    }

    @GetMapping("/inscrits/")
    public PageResponse<InscriptionPoleDto> inscrits(@RequestParam(required = false) Integer limit,
                                                      @RequestParam(required = false) Integer offset) {
        return service.inscrits(limit, offset);
    }

    @GetMapping("/examiner/")
    public PageResponse<ResultatCandidatDto> examiner(
            @RequestParam(required = false) Long commissionId,
            @RequestParam(required = false) Long sujetId,
            @RequestParam(required = false) Integer limit,
            @RequestParam(required = false) Integer offset) {
        return service.examiner(commissionId, sujetId, limit, offset);
    }

    @PutMapping("/examiner/{id}/")
    public ResultatCandidatDto modifierEvaluation(@PathVariable Long id,
                                                   @Valid @RequestBody ExaminerRequest request) {
        return service.modifierEvaluation(id, request);
    }

    @GetMapping("/pv/sujet/{sujetId}/")
    public org.springframework.http.ResponseEntity<byte[]> pvSujet(
            @PathVariable Long sujetId,
            @RequestParam(required = false) Long commissionId,
            @RequestParam(required = false) String langue) {
        return service.pvSujet(sujetId, commissionId, LanguePv.de(langue));
    }

}
