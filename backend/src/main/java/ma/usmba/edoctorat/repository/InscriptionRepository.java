package ma.usmba.edoctorat.repository;

import ma.usmba.edoctorat.entity.Inscription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface InscriptionRepository extends JpaRepository<Inscription, Long> {

    List<Inscription> findBySujetProfesseurId(Long professeurId);

    Page<Inscription> findByValiderFalse(Pageable pageable);

    boolean existsByCandidatIdAndSujetId(Long candidatId, Long sujetId);

    List<Inscription> findByCandidatId(Long candidatId);

    boolean existsBySujetId(Long sujetId);

    Page<Inscription> findBySujetFormationDoctoraleCedId(Long cedId, Pageable pageable);

    List<Inscription> findBySujetFormationDoctoraleCedIdOrderById(Long cedId);

    Page<Inscription> findBySujetFormationDoctoraleIdIn(List<Long> formationIds, Pageable pageable);

    /** Scolarité : recherche par CNE, nom ou prénom, avec filtre sur l'état (null = tous). */
    @Query("""
            select i from Inscription i join i.candidat c join c.user u
            where (:valider is null or i.valider = :valider)
              and (lower(c.cne) like lower(concat('%', :recherche, '%'))
                or lower(concat(u.firstName, ' ', u.lastName)) like lower(concat('%', :recherche, '%'))
                or lower(concat(u.lastName, ' ', u.firstName)) like lower(concat('%', :recherche, '%')))
            order by i.valider, i.id
            """)
    Page<Inscription> rechercher(@Param("recherche") String recherche, @Param("valider") Boolean valider,
                                 Pageable pageable);
}
