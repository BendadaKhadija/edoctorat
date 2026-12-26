package ma.usmba.edoctorat.scolarite.dto;

import ma.usmba.edoctorat.candidat.dto.CandidatInfoDto;
import ma.usmba.edoctorat.candidat.dto.DiplomeDto;

import java.util.List;

/** Dossier complet affiché au guichet. enLigne = le candidat a déjà mis un fichier dans l'application. */
public record DossierDetailDto(DossierDto dossier, CandidatInfoDto candidat, List<DiplomeDto> diplomes,
                               List<PieceDto> pieces, boolean periodeOuverte) {

    public record PieceDto(String code, String libelle, boolean enLigne) {
    }
}
