package ma.usmba.edoctorat.common;

import ma.usmba.edoctorat.entity.Calendrier;
import ma.usmba.edoctorat.repository.CalendrierRepository;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class PeriodeServiceTest {

    private final CalendrierRepository calendrier = mock(CalendrierRepository.class);
    private final PeriodeService service = new PeriodeService(calendrier);

    @Test
    void afficheLaPeriodeEnCoursPuisLaProchainePuisLaDerniere() {
        Calendrier passee = periode(-30, -20);
        Calendrier enCours = periode(-2, 0);
        Calendrier prochaine = periode(5, 10);

        when(calendrier.findAll()).thenReturn(List.of(passee, prochaine, enCours));
        assertSame(enCours, service.aAfficher("inscription").orElseThrow());
        assertTrue(service.estOuverte("inscription"));   // le dernier jour compte encore

        when(calendrier.findAll()).thenReturn(List.of(passee, prochaine));
        assertSame(prochaine, service.aAfficher("inscription").orElseThrow());
        assertFalse(service.estOuverte("inscription"));

        when(calendrier.findAll()).thenReturn(List.of(passee));
        assertSame(passee, service.aAfficher("inscription").orElseThrow());
        assertTrue(service.aAfficher("candidature").isEmpty());
    }

    private static Calendrier periode(int debut, int fin) {
        Calendrier c = new Calendrier();
        c.setAction("Inscription des doctorants");
        c.setDateDebut(LocalDate.now().plusDays(debut));
        c.setDateFin(LocalDate.now().plusDays(fin));
        return c;
    }
}
