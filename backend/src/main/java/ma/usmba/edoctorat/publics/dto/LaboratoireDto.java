package ma.usmba.edoctorat.publics.dto;

import ma.usmba.edoctorat.entity.Laboratoire;

public record LaboratoireDto(Long id, String nomLaboratoire, String description, String pathImage,
                             String initial, RefDto ced, ProfesseurRefDto directeur,
                             EtablissementDto etablissement) {

    public static LaboratoireDto from(Laboratoire l) {
        return new LaboratoireDto(l.getId(), l.getNomLaboratoire(), l.getDescription(), l.getPathImage(),
                l.getInitial(), new RefDto(l.getCed().getId(), l.getCed().getTitre()),
                ProfesseurRefDto.from(l.getDirecteur()), EtablissementDto.from(l.getEtablissement()));
    }
}
