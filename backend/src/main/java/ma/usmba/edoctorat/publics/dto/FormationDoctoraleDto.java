package ma.usmba.edoctorat.publics.dto;

import ma.usmba.edoctorat.entity.FormationDoctorale;

import java.time.LocalDate;

public record FormationDoctoraleDto(Long id, String pathImage, String initiale, String titre,
                                    String axeDeRecherche, LocalDate dateAccreditation,
                                    RefDto ced, EtablissementDto etablissement) {

    public static FormationDoctoraleDto from(FormationDoctorale f) {
        return new FormationDoctoraleDto(f.getId(), f.getPathImage(), f.getInitiale(), f.getTitre(),
                f.getAxeDeRecherche(), f.getDateAccreditation(),
                new RefDto(f.getCed().getId(), f.getCed().getTitre()),
                EtablissementDto.from(f.getEtablissement()));
    }
}
