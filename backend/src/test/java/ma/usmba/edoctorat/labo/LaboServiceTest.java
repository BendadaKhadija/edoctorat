package ma.usmba.edoctorat.labo;

import com.lowagie.text.pdf.PdfReader;
import com.lowagie.text.pdf.parser.PdfTextExtractor;
import ma.usmba.edoctorat.common.BusinessException;
import ma.usmba.edoctorat.common.PeriodeService;
import ma.usmba.edoctorat.common.ResourceNotFoundException;
import ma.usmba.edoctorat.entity.AuthUser;
import ma.usmba.edoctorat.entity.Candidat;
import ma.usmba.edoctorat.entity.Commission;
import ma.usmba.edoctorat.entity.Examiner;
import ma.usmba.edoctorat.entity.FormationDoctorale;
import ma.usmba.edoctorat.entity.Laboratoire;
import ma.usmba.edoctorat.entity.Postuler;
import ma.usmba.edoctorat.entity.Professeur;
import ma.usmba.edoctorat.entity.Sujet;
import ma.usmba.edoctorat.repository.*;
import ma.usmba.edoctorat.security.CurrentUserService;
import org.junit.jupiter.api.Test;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.HttpStatus;

import java.io.ByteArrayInputStream;
import java.time.LocalDate;
import java.time.LocalTime;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.*;

class LaboServiceTest {

    @Test
    void refuseUnImportCsvSansFichier() {
        CurrentUserService currentUser = mock(CurrentUserService.class);
        LaboratoireRepository laboratoires = mock(LaboratoireRepository.class);

        Professeur directeur = new Professeur();
        directeur.setId(3L);
        Laboratoire laboratoire = new Laboratoire();
        laboratoire.setId(1L);
        laboratoire.setDirecteur(directeur);

        when(currentUser.getCurrentProfesseur()).thenReturn(directeur);
        when(laboratoires.findByDirecteurId(3L)).thenReturn(Optional.of(laboratoire));

        LaboService service = new LaboService(
                currentUser,
                laboratoires,
                mock(ProfesseurRepository.class),
                mock(SujetRepository.class),
                mock(FormationDoctoraleRepository.class),
                mock(PostulerRepository.class),
                mock(ExaminerRepository.class),
                mock(NotificationRepository.class),
                mock(CommissionRepository.class),
                mock(InscriptionRepository.class), mock(PeriodeService.class));

        assertThrows(BusinessException.class, () -> service.importerSujetsCsv(null));
    }

    @Test
    void importeUnTitreCsvContenantUneVirgule() throws Exception {
        CurrentUserService currentUser = mock(CurrentUserService.class);
        LaboratoireRepository laboratoires = mock(LaboratoireRepository.class);
        ProfesseurRepository professeurs = mock(ProfesseurRepository.class);
        SujetRepository sujets = mock(SujetRepository.class);
        FormationDoctoraleRepository formations = mock(FormationDoctoraleRepository.class);

        Professeur directeur = new Professeur();
        directeur.setId(3L);
        Laboratoire laboratoire = new Laboratoire();
        laboratoire.setId(1L);
        laboratoire.setDirecteur(directeur);

        Professeur auteur = new Professeur();
        auteur.setId(4L);
        auteur.setLabo(laboratoire);
        AuthUser auteurUser = new AuthUser();
        auteurUser.setLastName("Professeur");
        auteurUser.setFirstName("Test");
        auteur.setUser(auteurUser);
        when(currentUser.getCurrentProfesseur()).thenReturn(directeur);
        when(laboratoires.findByDirecteurId(3L)).thenReturn(Optional.of(laboratoire));
        when(professeurs.findById(4L)).thenReturn(Optional.of(auteur));
        when(formations.findById(5L)).thenReturn(Optional.of(new FormationDoctorale()));
        when(sujets.save(any(Sujet.class))).thenAnswer(invocation -> invocation.getArgument(0));

        MultipartFile fichier = mock(MultipartFile.class);
        when(fichier.isEmpty()).thenReturn(false);
        when(fichier.getOriginalFilename()).thenReturn("sujets.csv");
        when(fichier.getInputStream()).thenReturn(new ByteArrayInputStream(
                ("titre,description,formationDoctoraleId,professeurId\n"
                        + "\"Sujet, avec virgule\",Description,5,4\n")
                        .getBytes(StandardCharsets.UTF_8)));

        LaboService service = new LaboService(
                currentUser,
                laboratoires,
                professeurs,
                sujets,
                formations,
                mock(PostulerRepository.class),
                mock(ExaminerRepository.class),
                mock(NotificationRepository.class),
                mock(CommissionRepository.class),
                mock(InscriptionRepository.class), mock(PeriodeService.class));

        assertEquals(1, service.importerSujetsCsv(fichier));
        verify(sujets).save(argThat(sujet -> "Sujet, avec virgule".equals(sujet.getTitre())));
    }

    @Test
    void refuseLesGuillemetsCsvMalFormesAvantLaCreation() throws Exception {
        CurrentUserService currentUser = mock(CurrentUserService.class);
        LaboratoireRepository laboratoires = mock(LaboratoireRepository.class);
        SujetRepository sujets = mock(SujetRepository.class);

        Professeur directeur = new Professeur();
        directeur.setId(3L);
        Laboratoire laboratoire = new Laboratoire();
        laboratoire.setId(1L);
        when(currentUser.getCurrentProfesseur()).thenReturn(directeur);
        when(laboratoires.findByDirecteurId(3L)).thenReturn(Optional.of(laboratoire));

        MultipartFile fichier = mock(MultipartFile.class);
        when(fichier.isEmpty()).thenReturn(false);
        when(fichier.getOriginalFilename()).thenReturn("sujets.csv");
        when(fichier.getInputStream()).thenReturn(new ByteArrayInputStream(
                ("titre,formationDoctoraleId,professeurId\n"
                        + "\"Sujet,5,4\n")
                        .getBytes(StandardCharsets.UTF_8)));

        LaboService service = new LaboService(
                currentUser,
                laboratoires,
                mock(ProfesseurRepository.class),
                sujets,
                mock(FormationDoctoraleRepository.class),
                mock(PostulerRepository.class),
                mock(ExaminerRepository.class),
                mock(NotificationRepository.class),
                mock(CommissionRepository.class),
                mock(InscriptionRepository.class), mock(PeriodeService.class));

        assertThrows(BusinessException.class, () -> service.importerSujetsCsv(fichier));
        verify(sujets, never()).save(any());
    }

    @Test
    void pvGlobalInclutLesCandidatsEtLesDecisionsSansFabriquerDeNotes() throws Exception {
        CurrentUserService currentUser = mock(CurrentUserService.class);
        LaboratoireRepository laboratoires = mock(LaboratoireRepository.class);
        CommissionRepository commissions = mock(CommissionRepository.class);
        ExaminerRepository examiners = mock(ExaminerRepository.class);
        PostulerRepository postulers = mock(PostulerRepository.class);

        AuthUser directeurUser = new AuthUser();
        directeurUser.setLastName("Directeur");
        directeurUser.setFirstName("Labo");
        Professeur directeur = new Professeur();
        directeur.setId(3L);
        directeur.setUser(directeurUser);
        when(currentUser.getCurrentProfesseur()).thenReturn(directeur);

        Laboratoire laboratoire = new Laboratoire();
        laboratoire.setId(1L);
        laboratoire.setNomLaboratoire("Laboratoire QA");
        laboratoire.setDirecteur(directeur);
        when(laboratoires.findByDirecteurId(3L)).thenReturn(Optional.of(laboratoire));

        AuthUser professeurUser = new AuthUser();
        professeurUser.setLastName("Professeur");
        professeurUser.setFirstName("Ada");
        Professeur professeur = new Professeur();
        professeur.setId(4L);
        professeur.setUser(professeurUser);
        professeur.setLabo(laboratoire);

        Sujet sujet = new Sujet();
        sujet.setId(8L);
        sujet.setTitre("Sujet du laboratoire");
        sujet.setProfesseur(professeur);

        AuthUser candidatUser = new AuthUser();
        candidatUser.setLastName("Benda");
        candidatUser.setFirstName("Nora");
        Candidat candidat = new Candidat();
        candidat.setId(21L);
        candidat.setCne("CNE21");
        candidat.setUser(candidatUser);

        AuthUser candidatSansEvaluationUser = new AuthUser();
        candidatSansEvaluationUser.setLastName("Absent");
        candidatSansEvaluationUser.setFirstName("Sara");
        Candidat candidatSansEvaluation = new Candidat();
        candidatSansEvaluation.setId(22L);
        candidatSansEvaluation.setCne("CNE22");
        candidatSansEvaluation.setUser(candidatSansEvaluationUser);

        Postuler candidature = new Postuler();
        candidature.setCandidat(candidat);
        candidature.setSujet(sujet);
        Postuler candidatureSansEvaluation = new Postuler();
        candidatureSansEvaluation.setCandidat(candidatSansEvaluation);
        candidatureSansEvaluation.setSujet(sujet);
        when(postulers.findBySujetProfesseurLaboId(1L))
                .thenReturn(List.of(candidature, candidatureSansEvaluation));

        Commission commission = new Commission();
        commission.setId(9L);
        commission.setLabo(laboratoire);
        commission.setDateCommission(LocalDate.of(2026, 12, 1));
        commission.setHeure(LocalTime.of(9, 0));
        commission.setLieu("Fes");
        commission.setProfesseurs(Set.of(professeur));
        when(commissions.findByLaboId(1L)).thenReturn(List.of(commission));

        Examiner evaluation = new Examiner();
        evaluation.setCommission(commission);
        evaluation.setSujet(sujet);
        evaluation.setCandidat(candidat);
        evaluation.setDecision("LP");
        evaluation.setNoteDossier(17f);
        evaluation.setNoteEcrite(16);
        evaluation.setNoteEntretien(18);
        evaluation.setLangueDossier("Francais");
        evaluation.setLangueEntretien("Arabe");
        when(examiners.findByCommissionId(9L)).thenReturn(List.of(evaluation));

        LaboService service = new LaboService(
                currentUser, laboratoires, mock(ProfesseurRepository.class),
                mock(SujetRepository.class), mock(FormationDoctoraleRepository.class),
                postulers, examiners, mock(NotificationRepository.class),
                commissions, mock(InscriptionRepository.class), mock(PeriodeService.class));

        var response = service.pvGlobal(ma.usmba.edoctorat.professeur.LanguePv.FR);

        assertEquals(200, response.getStatusCode().value());
        try (PdfReader reader = new PdfReader(response.getBody())) {
            String contenu = new PdfTextExtractor(reader).getTextFromPage(1);
            assertTrue(contenu.contains("Benda Nora"));
            assertTrue(contenu.contains("Absent Sara"));
            assertTrue(contenu.toLowerCase().contains("liste principale"));
            assertTrue(contenu.contains("Sujet du laboratoire"));
            assertTrue(contenu.contains("CNE21"));
            assertTrue(contenu.contains("Francais"));
            assertTrue(contenu.contains("Professeur Ada"));
        }
    }

    @Test
    void refuseDeModifierUneEvaluationVerrouillee() {
        CurrentUserService currentUser = mock(CurrentUserService.class);
        LaboratoireRepository laboratoires = mock(LaboratoireRepository.class);
        ExaminerRepository examiners = mock(ExaminerRepository.class);
        Professeur directeur = new Professeur();
        directeur.setId(3L);
        when(currentUser.getCurrentProfesseur()).thenReturn(directeur);

        Laboratoire laboratoire = new Laboratoire();
        laboratoire.setId(1L);
        when(laboratoires.findByDirecteurId(3L)).thenReturn(Optional.of(laboratoire));

        Commission commission = new Commission();
        commission.setLabo(laboratoire);
        Examiner evaluation = new Examiner();
        evaluation.setCommission(commission);
        evaluation.setDecision("LP");
        evaluation.setValider(true);
        when(examiners.findById(44L)).thenReturn(Optional.of(evaluation));

        LaboService service = new LaboService(
                currentUser, laboratoires, mock(ProfesseurRepository.class),
                mock(SujetRepository.class), mock(FormationDoctoraleRepository.class),
                mock(PostulerRepository.class), examiners, mock(NotificationRepository.class),
                mock(CommissionRepository.class), mock(InscriptionRepository.class), mock(PeriodeService.class));

        BusinessException erreur = assertThrows(BusinessException.class,
                () -> service.validerExaminer(44L,
                        new ma.usmba.edoctorat.professeur.dto.ExaminerRequest(
                                12f, null, null, null, null, "LP", null)));

        assertEquals(HttpStatus.CONFLICT, erreur.getStatus());
        verify(examiners, never()).save(any());
    }

    /** Sujet publie du labo 1 (professeur 4), co-dirige par le professeur 6 du labo 2. */
    private static LaboService serviceAvecSujetPublie(Sujet sujet, SujetRepository sujets) {
        return serviceAvecSujetPublie(sujet, sujets, mock(PeriodeService.class));
    }

    private static LaboService serviceAvecSujetPublie(Sujet sujet, SujetRepository sujets,
                                                      PeriodeService periodes) {
        CurrentUserService currentUser = mock(CurrentUserService.class);
        LaboratoireRepository laboratoires = mock(LaboratoireRepository.class);
        ProfesseurRepository professeurs = mock(ProfesseurRepository.class);
        FormationDoctoraleRepository formations = mock(FormationDoctoraleRepository.class);
        Laboratoire labo = new Laboratoire();
        labo.setId(1L);
        Laboratoire autreLabo = new Laboratoire();
        autreLabo.setId(2L);
        Professeur directeur = unProfesseur(3L, labo);
        Professeur auteur = unProfesseur(4L, labo);
        Professeur coDirecteurExterne = unProfesseur(6L, autreLabo);
        Professeur autreExterne = unProfesseur(7L, autreLabo);
        sujet.setId(80L);
        sujet.setProfesseur(auteur);
        sujet.setCoDirecteur(coDirecteurExterne);
        sujet.setPublier(true);
        when(currentUser.getCurrentProfesseur()).thenReturn(directeur);
        when(laboratoires.findByDirecteurId(3L)).thenReturn(Optional.of(labo));
        when(professeurs.findById(4L)).thenReturn(Optional.of(auteur));
        when(professeurs.findById(6L)).thenReturn(Optional.of(coDirecteurExterne));
        when(professeurs.findById(7L)).thenReturn(Optional.of(autreExterne));
        when(formations.findById(5L)).thenReturn(Optional.of(new FormationDoctorale()));
        when(sujets.findById(80L)).thenReturn(Optional.of(sujet));
        when(sujets.save(any(Sujet.class))).thenAnswer(invocation -> invocation.getArgument(0));
        return new LaboService(
                currentUser, laboratoires, professeurs, sujets, formations,
                mock(PostulerRepository.class), mock(ExaminerRepository.class),
                mock(NotificationRepository.class), mock(CommissionRepository.class),
                mock(InscriptionRepository.class), periodes);
    }

    private static Professeur unProfesseur(Long id, Laboratoire labo) {
        AuthUser user = new AuthUser();
        user.setLastName("Nom" + id);
        user.setFirstName("Prenom" + id);
        Professeur professeur = new Professeur();
        professeur.setId(id);
        professeur.setLabo(labo);
        professeur.setUser(user);
        return professeur;
    }

    @Test
    void leDirecteurValideUneDecisionDeLaCommissionMaisNeSaisitNiRejeteNiAbsent() {
        CurrentUserService currentUser = mock(CurrentUserService.class);
        LaboratoireRepository laboratoires = mock(LaboratoireRepository.class);
        ExaminerRepository examiners = mock(ExaminerRepository.class);
        Laboratoire labo = new Laboratoire();
        labo.setId(1L);
        Professeur directeur = unProfesseur(3L, labo);
        Commission commission = new Commission();
        commission.setLabo(labo);
        Candidat candidat = new Candidat();
        candidat.setId(21L);
        candidat.setUser(directeur.getUser());
        Sujet sujet = new Sujet();
        sujet.setId(80L);
        sujet.setProfesseur(directeur);
        Examiner evaluation = new Examiner();
        evaluation.setCommission(commission);
        evaluation.setCandidat(candidat);
        evaluation.setSujet(sujet);
        when(currentUser.getCurrentProfesseur()).thenReturn(directeur);
        when(laboratoires.findByDirecteurId(3L)).thenReturn(Optional.of(labo));
        when(examiners.findById(44L)).thenReturn(Optional.of(evaluation));
        when(examiners.save(evaluation)).thenReturn(evaluation);
        LaboService service = new LaboService(
                currentUser, laboratoires, mock(ProfesseurRepository.class),
                mock(SujetRepository.class), mock(FormationDoctoraleRepository.class),
                mock(PostulerRepository.class), examiners, mock(NotificationRepository.class),
                mock(CommissionRepository.class), mock(InscriptionRepository.class), mock(PeriodeService.class));
        var valider = new ma.usmba.edoctorat.professeur.dto.ExaminerRequest(
                null, null, null, null, null, null, true);

        assertThrows(BusinessException.class, () -> service.validerExaminer(44L, valider));
        assertThrows(BusinessException.class, () -> service.validerExaminer(44L,
                new ma.usmba.edoctorat.professeur.dto.ExaminerRequest(
                        null, null, null, null, null, "ABSENT", null)));

        evaluation.setValider(false);
        evaluation.setDecision("REJETE");
        assertTrue(service.validerExaminer(44L, valider).valider());
        assertEquals("REJETE", evaluation.getDecision());
    }

    @Test
    void modifierUnSujetConserveLaPublicationEtLeCoDirecteurExterne() {
        Sujet sujet = new Sujet();
        LaboService service = serviceAvecSujetPublie(sujet, mock(SujetRepository.class));

        var resultat = service.modifierSujet(80L, new ma.usmba.edoctorat.professeur.dto.SujetRequest(
                "Nouveau titre", "Description", 5L, 6L, 4L));

        assertEquals("Nouveau titre", resultat.titre());
        assertEquals(6L, resultat.coDirecteur().id());
        assertTrue(resultat.publier());
    }

    @Test
    void refuseUnNouveauCoDirecteurExterneOuIdentiqueAuDirecteur() {
        SujetRepository sujets = mock(SujetRepository.class);
        LaboService service = serviceAvecSujetPublie(new Sujet(), sujets);

        for (Long coDirecteurId : List.of(7L, 4L)) {
            assertThrows(BusinessException.class, () -> service.modifierSujet(
                    80L, new ma.usmba.edoctorat.professeur.dto.SujetRequest(
                            "Sujet", "Description", 5L, coDirecteurId, 4L)));
        }
        verify(sujets, never()).save(any());
    }

    @Test
    void refuseDeToucherAuxSujetsHorsPeriodeMemeParCsv() throws Exception {
        SujetRepository sujets = mock(SujetRepository.class);
        PeriodeService periodes = mock(PeriodeService.class);
        doThrow(new BusinessException("fermee")).when(periodes).verifier("proposition");
        LaboService service = serviceAvecSujetPublie(new Sujet(), sujets, periodes);
        MultipartFile fichier = mock(MultipartFile.class);
        when(fichier.getOriginalFilename()).thenReturn("sujets.csv");
        when(fichier.getInputStream()).thenReturn(new ByteArrayInputStream(
                "titre,formationDoctoraleId,professeurId\nSujet,5,4\n".getBytes(StandardCharsets.UTF_8)));

        assertThrows(BusinessException.class, () -> service.modifierSujet(
                80L, new ma.usmba.edoctorat.professeur.dto.SujetRequest("Sujet", null, 5L, null, 4L)));
        assertThrows(BusinessException.class, () -> service.supprimerSujet(80L));
        assertThrows(BusinessException.class, () -> service.importerSujetsCsv(fichier));
        verify(sujets, never()).save(any());
        verify(sujets, never()).delete(any());
    }

    @Test
    void lEquipeCompteLActiviteDeChaqueProfesseur() {
        CurrentUserService currentUser = mock(CurrentUserService.class);
        LaboratoireRepository laboratoires = mock(LaboratoireRepository.class);
        ProfesseurRepository professeurs = mock(ProfesseurRepository.class);
        SujetRepository sujets = mock(SujetRepository.class);
        CommissionRepository commissions = mock(CommissionRepository.class);
        InscriptionRepository inscriptions = mock(InscriptionRepository.class);
        Laboratoire labo = new Laboratoire();
        labo.setId(1L);
        Professeur directeur = unProfesseur(3L, labo);
        Professeur membre = unProfesseur(4L, labo);
        labo.setDirecteur(directeur);
        Sujet sujet = new Sujet();
        sujet.setProfesseur(membre);
        Commission commission = new Commission();
        commission.setProfesseurs(Set.of(membre, directeur));
        var validee = new ma.usmba.edoctorat.entity.Inscription();
        validee.setValider(true);
        when(currentUser.getCurrentProfesseur()).thenReturn(directeur);
        when(laboratoires.findByDirecteurId(3L)).thenReturn(Optional.of(labo));
        when(professeurs.findByLaboId(1L)).thenReturn(List.of(membre, directeur));
        when(sujets.findByProfesseurLaboId(eq(1L), any())).thenReturn(new org.springframework.data.domain.PageImpl<>(List.of(sujet)));
        when(commissions.findByLaboId(1L)).thenReturn(List.of(commission));
        when(inscriptions.findBySujetProfesseurId(4L))
                .thenReturn(List.of(validee, new ma.usmba.edoctorat.entity.Inscription()));

        var equipe = new LaboService(currentUser, laboratoires, professeurs, sujets,
                mock(FormationDoctoraleRepository.class), mock(PostulerRepository.class),
                mock(ExaminerRepository.class), mock(NotificationRepository.class), commissions, inscriptions,
                mock(PeriodeService.class)).equipe(null, null).results();

        assertTrue(equipe.get(0).directeur());
        assertEquals(List.of(4L, 1L, 1L, 1L), List.of(equipe.get(1).id(), equipe.get(1).sujets(),
                equipe.get(1).commissions(), equipe.get(1).doctorants()));
    }

    @Test
    void refuseUnCsvQuiPublieDesSujets() throws Exception {
        SujetRepository sujets = mock(SujetRepository.class);
        LaboService service = serviceAvecSujetPublie(new Sujet(), sujets);
        MultipartFile fichier = mock(MultipartFile.class);
        when(fichier.getOriginalFilename()).thenReturn("sujets.csv");
        when(fichier.getInputStream()).thenReturn(new ByteArrayInputStream(
                "titre,formationDoctoraleId,professeurId,publier\nSujet,5,4,true\n"
                        .getBytes(StandardCharsets.UTF_8)));

        assertThrows(BusinessException.class, () -> service.importerSujetsCsv(fichier));
        verify(sujets, never()).save(any());
    }

    @Test
    void refuseUnSujetAppartenantAUnAutreLaboratoire() {
        CurrentUserService currentUser = mock(CurrentUserService.class);
        LaboratoireRepository laboratoires = mock(LaboratoireRepository.class);
        SujetRepository sujets = mock(SujetRepository.class);
        Professeur directeur = new Professeur();
        directeur.setId(3L);
        when(currentUser.getCurrentProfesseur()).thenReturn(directeur);

        Laboratoire laboratoireCourant = new Laboratoire();
        laboratoireCourant.setId(1L);
        when(laboratoires.findByDirecteurId(3L)).thenReturn(Optional.of(laboratoireCourant));

        Laboratoire autreLaboratoire = new Laboratoire();
        autreLaboratoire.setId(2L);
        Professeur auteurAutreLabo = new Professeur();
        auteurAutreLabo.setLabo(autreLaboratoire);
        Sujet sujetAutreLabo = new Sujet();
        sujetAutreLabo.setId(80L);
        sujetAutreLabo.setProfesseur(auteurAutreLabo);
        when(sujets.findById(80L)).thenReturn(Optional.of(sujetAutreLabo));

        LaboService service = new LaboService(
                currentUser, laboratoires, mock(ProfesseurRepository.class), sujets,
                mock(FormationDoctoraleRepository.class), mock(PostulerRepository.class),
                mock(ExaminerRepository.class), mock(NotificationRepository.class),
                mock(CommissionRepository.class), mock(InscriptionRepository.class), mock(PeriodeService.class));

        assertThrows(ResourceNotFoundException.class, () -> service.modifierSujet(
                80L, new ma.usmba.edoctorat.professeur.dto.SujetRequest(
                        "Sujet", "Description", 5L, null, 4L)));
        verify(sujets, never()).save(any());
    }
}
