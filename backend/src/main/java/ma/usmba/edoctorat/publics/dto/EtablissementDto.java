package ma.usmba.edoctorat.publics.dto;

import ma.usmba.edoctorat.entity.Etablissement;

public record EtablissementDto(String idEtablissement, String nomEtablissement) {

    public static EtablissementDto from(Etablissement e) {
        return e == null ? null : new EtablissementDto(e.getIdEtablissement(), e.getNomEtablissement());
    }
}
