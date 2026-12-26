package ma.usmba.edoctorat.professeur.dto;

import java.util.List;

public record DossierCandidatDto(Long id,
                                 String cne,
                                 String cin,
                                 String nom,
                                 String prenom,
                                 String email,
                                 String telephone,
                                 String adresse,
                                 Integer etatDossier,
                                 String pathCv,
                                 String pathPhoto,
                                 List<DiplomeDto> diplomes) {

    public record DiplomeDto(Long id,
                             String intitule,
                             String type,
                             String mention,
                             String pays,
                             String etablissement,
                             String specialite,
                             String ville,
                             String province,
                             Double moyenGenerale,
                             List<AnnexeDto> annexes) {
    }

    public record AnnexeDto(Long id,
                            String type,
                            String titre,
                            String pathFile) {
    }
}
