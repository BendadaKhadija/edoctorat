package ma.usmba.edoctorat.candidat.dto;

import ma.usmba.edoctorat.entity.Annexe;

/** Piece jointe d un diplome (diplome scanne, releve de notes, memoire). */
public record AnnexeDto(Long id, String typeAnnexe, String titre, String pathFile) {

    public static AnnexeDto from(Annexe a) {
        return new AnnexeDto(a.getId(), a.getTypeAnnexe(), a.getTitre(), a.getPathFile());
    }
}