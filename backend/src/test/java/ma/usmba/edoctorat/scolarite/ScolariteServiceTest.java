package ma.usmba.edoctorat.scolarite;

import ma.usmba.edoctorat.common.BusinessException;
import ma.usmba.edoctorat.common.PeriodeService;
import ma.usmba.edoctorat.entity.*;
import ma.usmba.edoctorat.repository.DiplomeRepository;
import ma.usmba.edoctorat.repository.InscriptionRepository;
import ma.usmba.edoctorat.scolarite.dto.ControleDossierRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.EnumSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ScolariteServiceTest {

    private final InscriptionRepository inscriptions = mock(InscriptionRepository.class);
    private final PeriodeService periodes = mock(PeriodeService.class);
    private final ScolariteService service = new ScolariteService(inscriptions, mock(DiplomeRepository.class), periodes);
    private Inscription dossier;

    @BeforeEach
    void preparer() {
        AuthUser user = new AuthUser();
        user.setFirstName("Salma");
        user.setLastName("Amrani");
        user.setEmail("salma@example.com");
        Candidat candidat = new Candidat();
        candidat.setCne("R130000001");
        candidat.setCin("CD100001");
        candidat.setUser(user);
        Professeur prof = new Professeur();
        prof.setUser(user);
        Ced ced = new Ced();
        ced.setTitre("CED");
        ced.setId(3L);
        FormationDoctorale formation = new FormationDoctorale();
        formation.setCed(ced);
        formation.setId(7L);
        formation.setTitre("Informatique");
        Sujet sujet = new Sujet();
        sujet.setProfesseur(prof);
        sujet.setTitre("=1+1");
        sujet.setFormationDoctorale(formation);
        dossier = new Inscription();
        dossier.setId(1L);
        dossier.setCandidat(candidat);
        dossier.setSujet(sujet);
        when(inscriptions.findById(1L)).thenReturn(Optional.of(dossier));
    }

    @Test
    void refuseDeValiderUnDossierIncomplet() {
        var requete = new ControleDossierRequest(true, Set.of(PieceDossier.CIN), null);
        BusinessException e = assertThrows(BusinessException.class, () -> service.controler(1L, requete));
        assertTrue(e.getMessage().contains("Relevés de notes"));
        assertFalse(dossier.getValider());
    }

    @Test
    void valideUnDossierCompletPuisDonneLeRecu() {
        service.controler(1L, new ControleDossierRequest(true, EnumSet.allOf(PieceDossier.class), " "));
        assertTrue(dossier.getValider());
        assertEquals(LocalDate.now(), dossier.getDateDiposeDossier());
        assertNull(dossier.getRemarque());
        assertEquals("%PDF", new String(service.recu(1L), 0, 4));
    }

    @Test
    void noteLesPiecesManquantes() {
        service.controler(1L, new ControleDossierRequest(false,
                EnumSet.complementOf(EnumSet.of(PieceDossier.CV)), "revient lundi"));
        assertEquals("Manque : Curriculum vitae. revient lundi", dossier.getRemarque());
    }

    @Test
    void laRemarqueTientDansLaColonne() {
        service.controler(1L, new ControleDossierRequest(false, Set.of(), "x".repeat(120)));
        assertTrue(dossier.getRemarque().length() <= 255);
    }

    @Test
    void pasDeRecuAvantLaValidation() {
        assertThrows(BusinessException.class, () -> service.recu(1L));
    }

    @Test
    void rienNeChangeHorsPeriode() {
        doThrow(new BusinessException("fermée")).when(periodes).verifier("inscription");
        var requete = new ControleDossierRequest(true, EnumSet.allOf(PieceDossier.class), null);
        assertThrows(BusinessException.class, () -> service.controler(1L, requete));
        assertFalse(dossier.getValider());
    }

    @Test
    void leTableauDeBordSuitLEtatDuDossier() {
        when(inscriptions.rechercher("", null, null, null, Pageable.unpaged())).thenReturn(new PageImpl<>(List.of(dossier)));
        assertEquals(1, service.statistiques().aControler());

        service.controler(1L, new ControleDossierRequest(false, Set.of(PieceDossier.CIN), null));
        assertEquals(1, service.statistiques().incomplets());

        service.controler(1L, new ControleDossierRequest(true, EnumSet.allOf(PieceDossier.class), null));
        var stats = service.statistiques();
        assertEquals(1, stats.valides());
        assertEquals("Informatique", stats.formations().getFirst().titre());
        assertNull(stats.periode());   // aucune période dans le calendrier : pas d'erreur
    }

    @Test
    void leCsvGardeLesAccentsEtNeutraliseLesFormules() {
        dossier.setValider(true);
        dossier.setDateDiposeDossier(LocalDate.of(2026, 12, 26));
        when(inscriptions.rechercher("", true, 7L, null, Pageable.unpaged())).thenReturn(new PageImpl<>(List.of(dossier)));
        String csv = new String(service.registreCsv("", 7L, null), StandardCharsets.UTF_8);
        assertTrue(csv.startsWith("\uFEFF\"N° reçu\";"));
        assertTrue(csv.contains("\"2026-00001\";\"26/12/2026\";\"R130000001\""));
        assertTrue(csv.contains("\"'=1+1\""));
    }
}
