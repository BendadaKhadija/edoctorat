package ma.usmba.edoctorat.candidat.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;

/** Formulaire des informations personnelles (multipart/form-data). */
public record CandidatInfoRequest(
        @NotBlank String nom,
        @NotBlank String prenom,
        String nomCandidatAr,
        String prenomCandidatAr,
        @NotBlank String cne,
        @NotBlank String cin,
        @NotBlank String pays,
        @NotBlank String adresse,
        String adresseAr,
        String sexe,
        @NotBlank String villeDeNaissance,
        String villeDeNaissanceAr,
        @NotBlank String ville,
        @NotNull @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateDeNaissance,
        String typeDeHandiCape,
        String academie,
        String telCandidat,
        String situation_familiale,
        Boolean fonctionnaire) {
}