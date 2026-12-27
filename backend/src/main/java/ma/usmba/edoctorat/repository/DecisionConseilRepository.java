package ma.usmba.edoctorat.repository;

import ma.usmba.edoctorat.entity.DecisionConseil;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface DecisionConseilRepository extends JpaRepository<DecisionConseil, Long> {

    Page<DecisionConseil> findAllByOrderByDateConseilDescIdDesc(Pageable pageable);

    /** La dernière décision qui autorise la publication d'une liste (LP ou LA). */
    Optional<DecisionConseil> findFirstByListeOrderByDateConseilDescIdDesc(String liste);

    boolean existsByReferenceIgnoreCase(String reference);
}
