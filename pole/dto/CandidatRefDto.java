package ma.usmba.edoctorat.pole.dto;

import ma.usmba.edoctorat.entity.Candidat;

/** Candidat réduit : {id, cne, nom, prenom, email}. */
public record CandidatRefDto(Long id, String cne, String nom, String prenom, String email) {

    public static CandidatRefDto from(Candidat c) {
        return new CandidatRefDto(c.getId(), c.getCne(), c.getUser().getLastName(),
                c.getUser().getFirstName(), c.getUser().getEmail());
    }
}
