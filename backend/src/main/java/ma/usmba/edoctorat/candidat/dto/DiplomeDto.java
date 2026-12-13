package ma.usmba.edoctorat.candidat.dto;

import ma.usmba.edoctorat.entity.Diplome;

import java.time.LocalDate;
import java.util.List;

/** Un diplome du parcours. Memes champs que src/app/models/Diplome.ts. */
public record DiplomeDto(Long id, String intitule, String type, LocalDate dateCommission,
                         String mention, String pays, String etablissement, String specialite,
                         String ville, String province, Double moyen_generale,
                         List<AnnexeDto> annexes) {

    public static DiplomeDto from(Diplome d) {
        return new DiplomeDto(
                d.getId(), d.getIntitule(), d.getType(), d.getDateCommission(),
                d.getMention(), d.getPays(), d.getEtablissement(), d.getSpecialite(),
                d.getVille(), d.getProvince(), d.getMoyenGenerale(),
                d.getAnnexes().stream().map(AnnexeDto::from).toList());
    }
}