package ma.usmba.edoctorat.labo;

import jakarta.validation.Valid;
import ma.usmba.edoctorat.common.PageResponse;
import ma.usmba.edoctorat.pole.dto.CandidatureDto;
import ma.usmba.edoctorat.pole.dto.ResultatCandidatDto;
import ma.usmba.edoctorat.pole.dto.InscriptionPoleDto;
import ma.usmba.edoctorat.professeur.dto.ExaminerRequest;
import ma.usmba.edoctorat.professeur.dto.SujetDto;
import ma.usmba.edoctorat.professeur.dto.SujetRequest;
import ma.usmba.edoctorat.publics.dto.ProfesseurRefDto;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api")
@PreAuthorize("hasRole('DIRECTEUR_LABO')")
public class LaboController {

    private final LaboService service;

    public LaboController(LaboService service) {
        this.service = service;
    }

    @GetMapping("/sujetslabo/")
    public PageResponse<SujetDto> sujets(@RequestParam(required = false) Integer limit,
                                         @RequestParam(required = false) Integer offset) {
        return service.sujets(limit, offset);
    }

    @PostMapping("/sujetslabo/")
    @ResponseStatus(HttpStatus.CREATED)
    public SujetDto creerSujet(@Valid @RequestBody SujetRequest request) {
        return service.creerSujet(request);
    }

    @PutMapping("/sujetslabo/{id}/")
    public SujetDto modifierSujet(@PathVariable Long id, @Valid @RequestBody SujetRequest request) {
        return service.modifierSujet(id, request);
    }

    @DeleteMapping("/sujetslabo/{id}/")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimerSujet(@PathVariable Long id) {
        service.supprimerSujet(id);
    }

    @GetMapping("/labo_professeur/")
    public PageResponse<ProfesseurRefDto> professeurs(@RequestParam(required = false) Integer limit,
                                                       @RequestParam(required = false) Integer offset) {
        return service.professeurs(limit, offset);
    }

    @GetMapping("/labo/equipe/")
    public PageResponse<ma.usmba.edoctorat.labo.dto.MembreLaboDto> equipe(
            @RequestParam(required = false) Integer limit,
            @RequestParam(required = false) Integer offset) {
        return service.equipe(limit, offset);
    }

    @GetMapping("/labo_candidat/")
    public PageResponse<CandidatureDto> candidats(@RequestParam(required = false) Integer limit,
                                                   @RequestParam(required = false) Integer offset) {
        return service.candidats(limit, offset);
    }

    @GetMapping("/get-sujet-candidat/{id}/")
    public PageResponse<CandidatureDto> candidatsSujet(@PathVariable Long id,
                                                        @RequestParam(required = false) Integer limit,
                                                        @RequestParam(required = false) Integer offset) {
        return service.candidatsSujet(id, limit, offset);
    }

    @PutMapping("/labo_valider_examiner/{id}/")
    public ResultatCandidatDto validerExaminer(@PathVariable Long id,
                                                @Valid @RequestBody ExaminerRequest request) {
        return service.validerExaminer(id, request);
    }

    @GetMapping("/pv/labo/")
    public org.springframework.http.ResponseEntity<byte[]> pvGlobal(@RequestParam(required = false) String langue) {
        return service.pvGlobal(ma.usmba.edoctorat.professeur.LanguePv.de(langue));
    }

    @GetMapping("/labo/resultats/")
    public PageResponse<ResultatCandidatDto> resultats(@RequestParam(required = false) Integer limit,
                                                       @RequestParam(required = false) Integer offset) {
        return service.resultats(limit, offset);
    }

    @GetMapping("/labo/inscrits/")
    public PageResponse<InscriptionPoleDto> inscrits(@RequestParam(required = false) Integer limit,
                                                      @RequestParam(required = false) Integer offset) {
        return service.inscrits(limit, offset);
    }

    @PostMapping(value = "/sujetslabo/import-csv/", consumes = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE)
    public java.util.Map<String, Integer> importerCsv(@RequestParam("fichier") MultipartFile fichier) {
        return java.util.Map.of("importes", service.importerSujetsCsv(fichier));
    }
}
