package ma.usmba.edoctorat.candidat.dto;

import ma.usmba.edoctorat.entity.Candidat;

import java.time.LocalDate;

/** Informations du candidat connecte. Memes noms de champs que le modele Angular. */
public record CandidatInfoDto(
        Long id,
        String cne,
        String cin,
        String pays,
        String nom,
        String prenom,
        String email,
        String nomCandidatAr,
        String prenomCandidatAr,
        String adresse,
        String adresseAr,
        String sexe,
        String villeDeNaissance,
        String villeDeNaissanceAr,
        String ville,
        LocalDate dateDeNaissance,
        String typeDeHandiCape,
        String academie,
        String telCandidat,
        String pathCv,
        String pathPhoto,
        Integer etatDossier,
        String situation_familiale,
        Boolean fonctionnaire
) {

    public static CandidatInfoDto from(Candidat c) {
        return new CandidatInfoDto(
                c.getId(),
                c.getCne(),
                c.getCin(),
                c.getPays() != null ? c.getPays().getNom() : null,
                c.getUser().getLastName(),
                c.getUser().getFirstName(),
                c.getUser().getEmail(),
                c.getNomCandidatAr(),
                c.getPrenomCandidatAr(),
                c.getAdresse(),
                c.getAdresseAr(),
                c.getSexe(),
                c.getVilleDeNaissance(),
                c.getVilleDeNaissanceAr(),
                c.getVille(),
                c.getDateDeNaissance(),
                c.getTypeDeHandiCape(),
                c.getAcademie(),
                c.getTelCandidat(),
                c.getPathCv(),
                c.getPathPhoto(),
                c.getEtatDossier(),
                c.getSituationFamiliale(),
                c.getFonctionaire()
        );
    }
}