package ma.usmba.edoctorat.scolarite.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import ma.usmba.edoctorat.scolarite.PieceDossier;

import java.util.Set;

/** Corps du PATCH : la décision, les pièces reçues au guichet et une remarque libre. */
public record ControleDossierRequest(@NotNull Boolean valider, Set<PieceDossier> piecesRecues,
                                     @Size(max = 120) String remarque) {
}
