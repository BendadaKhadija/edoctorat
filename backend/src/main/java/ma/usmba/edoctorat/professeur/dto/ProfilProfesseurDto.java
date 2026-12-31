package ma.usmba.edoctorat.professeur.dto;

import ma.usmba.edoctorat.entity.Professeur;

/** Réponse de GET et PUT /api/professeur/profil/, commune aux espaces professeur et directeur de laboratoire. */
public record ProfilProfesseurDto(String nom, String prenom, String email, String cin, String telephone,
                                  String pathPhoto, String grade, String specialite,
                                  String numSom, String etablissement, String laboratoire,
                                  Integer nombreEncadrer, long sujetsProposes) {

    public static ProfilProfesseurDto from(Professeur p, long sujetsProposes) {
        return new ProfilProfesseurDto(p.getUser().getLastName(), p.getUser().getFirstName(), p.getUser().getEmail(),
                p.getCin(), p.getTelProfesseur(), p.getPathPhoto(), p.getGrade(), p.getSpecialite(), p.getNumSOM(),
                p.getEtablissement() == null ? null : p.getEtablissement().getNomEtablissement(),
                p.getLabo() == null ? null : p.getLabo().getNomLaboratoire(),
                p.getNombreEncadrer(), sujetsProposes);
    }
}
