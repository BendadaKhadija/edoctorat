package ma.usmba.edoctorat.scolarite.dto;

import ma.usmba.edoctorat.entity.Inscription;
import ma.usmba.edoctorat.entity.Laboratoire;
import ma.usmba.edoctorat.entity.Sujet;
import ma.usmba.edoctorat.pole.dto.CandidatRefDto;

import java.time.LocalDate;

/** Une ligne de la liste. Mêmes champs que l'ancien écran scolarité. */
public record DossierDto(Long id, CandidatRefDto candidat, SujetDossierDto sujet,
                         LocalDate dateDiposeDossier, String remarque, Boolean valider) {

    public record SujetDossierDto(Long id, String titre, String formationDoctorale, String ced,
                                  String laboratoire, String directeurThese) {

        static SujetDossierDto from(Sujet s) {
            Laboratoire labo = s.getProfesseur().getLabo();
            return new SujetDossierDto(s.getId(), s.getTitre(),
                    s.getFormationDoctorale().getTitre(),
                    s.getFormationDoctorale().getCed().getTitre(),
                    labo == null ? null : labo.getNomLaboratoire(),
                    s.getProfesseur().getUser().getFirstName() + " " + s.getProfesseur().getUser().getLastName());
        }
    }

    public static DossierDto from(Inscription i) {
        return new DossierDto(i.getId(), CandidatRefDto.from(i.getCandidat()), SujetDossierDto.from(i.getSujet()),
                i.getDateDiposeDossier(), i.getRemarque(), i.getValider());
    }
}
