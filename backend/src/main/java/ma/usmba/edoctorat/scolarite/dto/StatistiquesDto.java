package ma.usmba.edoctorat.scolarite.dto;

import java.time.LocalDate;
import java.util.List;

/** Tableau de bord : les compteurs, la période d'inscription et les dossiers rangés par formation. */
public record StatistiquesDto(long total, long valides, long incomplets, long aControler,
                              PeriodeDto periode, List<FormationDto> formations) {

    /** VALIDE : reçu donné. INCOMPLET : déjà vu au guichet, il manque des pièces. A_CONTROLER : pas encore vu. */
    public enum Etat { VALIDE, INCOMPLET, A_CONTROLER }

    public record PeriodeDto(LocalDate dateDebut, LocalDate dateFin, boolean ouverte) {
    }

    public record FormationDto(Long id, String titre, Long cedId, String ced, List<EtatDossierDto> dossiers) {
    }

    public record EtatDossierDto(Long id, String cne, String nom, Etat etat) {
    }
}
