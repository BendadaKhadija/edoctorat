package ma.usmba.edoctorat.scolarite;

import ma.usmba.edoctorat.common.BusinessException;
import ma.usmba.edoctorat.common.PeriodeService;
import ma.usmba.edoctorat.entity.*;
import ma.usmba.edoctorat.repository.DiplomeRepository;
import ma.usmba.edoctorat.repository.InscriptionRepository;
import ma.usmba.edoctorat.scolarite.dto.ControleDossierRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.EnumSet;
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
        Candidat candidat = new Candidat();
        candidat.setCne("R130000001");
        candidat.setCin("CD100001");
        candidat.setUser(user);
        Professeur prof = new Professeur();
        prof.setUser(user);
        Ced ced = new Ced();
        ced.setTitre("CED");
        FormationDoctorale formation = new FormationDoctorale();
        formation.setCed(ced);
        Sujet sujet = new Sujet();
        sujet.setProfesseur(prof);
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
}
