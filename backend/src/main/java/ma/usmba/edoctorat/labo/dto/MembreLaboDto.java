package ma.usmba.edoctorat.labo.dto;

import ma.usmba.edoctorat.entity.Professeur;

/** Un professeur vu par le directeur de son laboratoire. */
public record MembreLaboDto(Long id, String nom, String prenom, String grade, String specialite, String pathPhoto,
                            boolean directeur, long sujets, long commissions, long doctorants) {

    public static MembreLaboDto from(Professeur p, boolean directeur, long sujets, long commissions, long doctorants) {
        return new MembreLaboDto(p.getId(), p.getUser().getLastName(), p.getUser().getFirstName(), p.getGrade(),
                p.getSpecialite(), p.getPathPhoto(), directeur, sujets, commissions, doctorants);
    }
}
