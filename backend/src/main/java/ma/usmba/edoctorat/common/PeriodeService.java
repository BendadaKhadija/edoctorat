package ma.usmba.edoctorat.common;

import ma.usmba.edoctorat.entity.Calendrier;
import ma.usmba.edoctorat.repository.CalendrierRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Locale;

/**
 * Règle du prof : une action n'est possible que pendant sa période, fixée par le pôle dans le calendrier.
 *
 * Exemple : periodeService.verifier("inscription");   // 400 si la période est fermée
 * Le mot est cherché dans la colonne "action" (« Inscription des doctorants »).
 */
@Service
public class PeriodeService {

    private final CalendrierRepository calendrierRepository;

    public PeriodeService(CalendrierRepository calendrierRepository) {
        this.calendrierRepository = calendrierRepository;
    }

    public boolean estOuverte(String mot) {
        LocalDate aujourdHui = LocalDate.now();
        return periodes(mot).stream()
                .anyMatch(c -> !aujourdHui.isBefore(c.getDateDebut()) && !aujourdHui.isAfter(c.getDateFin()));
    }

    public void verifier(String mot) {
        if (!estOuverte(mot)) {
            throw new BusinessException("Action impossible : la période « " + mot + " » est fermée (voir le calendrier).");
        }
    }

    private List<Calendrier> periodes(String mot) {
        String cherche = mot.toLowerCase(Locale.ROOT);
        return calendrierRepository.findAll().stream()
                .filter(c -> c.getAction() != null && c.getAction().toLowerCase(Locale.ROOT).contains(cherche))
                .toList();
    }
}
