package ma.usmba.edoctorat.repository;

import ma.usmba.edoctorat.entity.Inscription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface InscriptionRepository extends JpaRepository<Inscription, Long> {

    List<Inscription> findBySujetProfesseurId(Long professeurId);

    /** Inscriptions aux sujets d'un professeur, comme directeur ou co-directeur (passer deux fois son id). */
    List<Inscription> findBySujetProfesseurIdOrSujetCoDirecteurId(Long professeurId, Long coDirecteurId);

    Page<Inscription> findByValiderFalse(Pageable pageable);

    boolean existsByCandidatIdAndSujetId(Long candidatId, Long sujetId);

    List<Inscription> findByCandidatId(Long candidatId);

    boolean existsBySujetId(Long sujetId);

    Page<Inscription> findBySujetFormationDoctoraleCedId(Long cedId, Pageable pageable);

    List<Inscription> findBySujetFormationDoctoraleCedIdOrderById(Long cedId);

    Page<Inscription> findBySujetFormationDoctoraleIdIn(List<Long> formationIds, Pageable pageable);

    /** Scolarité : recherche par CNE, nom ou prénom, avec filtres sur l'état, la formation et le CED (null = tous). */
    @EntityGraph(attributePaths = {"candidat.user", "sujet.formationDoctorale.ced", "sujet.professeur.user",
            "sujet.professeur.labo"})
    @Query("""
            select i from Inscription i join i.candidat c join c.user u
            where (:valider is null or i.valider = :valider)
              and (:formation is null or i.sujet.formationDoctorale.id = :formation)
              and (:ced is null or i.sujet.formationDoctorale.ced.id = :ced)
              and (lower(c.cne) like lower(concat('%', :recherche, '%'))
                or lower(concat(u.firstName, ' ', u.lastName)) like lower(concat('%', :recherche, '%'))
                or lower(concat(u.lastName, ' ', u.firstName)) like lower(concat('%', :recherche, '%')))
            order by i.valider, i.id
            """)
    Page<Inscription> rechercher(@Param("recherche") String recherche, @Param("valider") Boolean valider,
                                 @Param("formation") Long formation, @Param("ced") Long ced,
                                 Pageable pageable);
}
