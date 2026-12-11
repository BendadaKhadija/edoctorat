package ma.usmba.edoctorat.ced;

import ma.usmba.edoctorat.common.BusinessException;
import ma.usmba.edoctorat.common.OffsetPageRequest;
import ma.usmba.edoctorat.common.PageResponse;
import ma.usmba.edoctorat.entity.Ced;
import ma.usmba.edoctorat.pole.CandidatureMapper;
import ma.usmba.edoctorat.pole.dto.CandidatureDto;
import ma.usmba.edoctorat.pole.dto.CommissionPoleDto;
import ma.usmba.edoctorat.pole.dto.InscriptionPoleDto;
import ma.usmba.edoctorat.pole.dto.ResultatCandidatDto;
import ma.usmba.edoctorat.pole.dto.SujetPoleDto;
import ma.usmba.edoctorat.repository.CedRepository;
import ma.usmba.edoctorat.repository.CommissionRepository;
import ma.usmba.edoctorat.repository.ExaminerRepository;
import ma.usmba.edoctorat.repository.InscriptionRepository;
import ma.usmba.edoctorat.repository.PostulerRepository;
import ma.usmba.edoctorat.repository.SujetRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Listes du directeur de CED, filtrées sur le CED dont il est directeur (professeur_ced.directeur_id). */
@Service
@Transactional(readOnly = true)
public class CedService {

    private final CedRepository cedRepository;
    private final SujetRepository sujetRepository;
    private final PostulerRepository postulerRepository;
    private final CommissionRepository commissionRepository;
    private final ExaminerRepository examinerRepository;
    private final InscriptionRepository inscriptionRepository;
    private final CandidatureMapper candidatureMapper;

    public CedService(CedRepository cedRepository, SujetRepository sujetRepository,
                      PostulerRepository postulerRepository, CommissionRepository commissionRepository,
                      ExaminerRepository examinerRepository, InscriptionRepository inscriptionRepository,
                      CandidatureMapper candidatureMapper) {
        this.cedRepository = cedRepository;
        this.sujetRepository = sujetRepository;
        this.postulerRepository = postulerRepository;
        this.commissionRepository = commissionRepository;
        this.examinerRepository = examinerRepository;
        this.inscriptionRepository = inscriptionRepository;
        this.candidatureMapper = candidatureMapper;
    }

    public PageResponse<SujetPoleDto> sujets(Long directeurId, Integer limit, Integer offset) {
        Long cedId = cedDuDirecteur(directeurId).getId();
        return PageResponse.of(sujetRepository.findByFormationDoctoraleCedId(cedId, OffsetPageRequest.of(limit, offset)),
                SujetPoleDto::from);
    }

    public PageResponse<CandidatureDto> candidats(Long directeurId, Integer limit, Integer offset) {
        Long cedId = cedDuDirecteur(directeurId).getId();
        return PageResponse.of(postulerRepository.findBySujetFormationDoctoraleCedId(cedId,
                OffsetPageRequest.of(limit, offset)), candidatureMapper::toDto);
    }

    public PageResponse<CommissionPoleDto> commissions(Long directeurId, Integer limit, Integer offset) {
        Long cedId = cedDuDirecteur(directeurId).getId();
        return PageResponse.of(commissionRepository.findByLaboCedId(cedId, OffsetPageRequest.of(limit, offset)),
                CommissionPoleDto::from);
    }

    public PageResponse<ResultatCandidatDto> resultats(Long directeurId, Integer limit, Integer offset) {
        Long cedId = cedDuDirecteur(directeurId).getId();
        return PageResponse.of(examinerRepository.findBySujetFormationDoctoraleCedId(cedId,
                OffsetPageRequest.of(limit, offset)), ResultatCandidatDto::from);
    }

    public PageResponse<InscriptionPoleDto> inscrits(Long directeurId, Integer limit, Integer offset) {
        Long cedId = cedDuDirecteur(directeurId).getId();
        return PageResponse.of(inscriptionRepository.findBySujetFormationDoctoraleCedId(cedId,
                OffsetPageRequest.of(limit, offset)), InscriptionPoleDto::from);
    }

    private Ced cedDuDirecteur(Long directeurId) {
        return cedRepository.findByDirecteurId(directeurId)
                .orElseThrow(() -> new BusinessException(HttpStatus.FORBIDDEN, "Vous n'êtes directeur d'aucun CED"));
    }
}
