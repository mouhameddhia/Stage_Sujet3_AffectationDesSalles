package com.aiservice.repository;

import com.aiservice.model.Affectation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.time.LocalDate;

@Repository
public interface AffectationRepository extends JpaRepository<Affectation, Long> {
    
    /**
     * Trouver toutes les affectations d'une classe
     */
    List<Affectation> findByClasseId(Long classeId);
    
    /**
     * Charger les affectations d'une classe en joignant la matière pour exposer matiere.nom
     */
    @Query("select a from Affectation a left join fetch a.matiere m where a.classe.id = :classeId")
    List<Affectation> findByClasseIdFetchMatiere(@Param("classeId") Long classeId);
    
    /**
     * Trouver toutes les affectations d'une matière
     */
    List<Affectation> findByMatiereId(Long matiereId);
    
    /**
     * Trouver toutes les affectations d'un horaire
     */
    List<Affectation> findByHoraireId(Long horaireId);
    
    /**
     * Trouver toutes les affectations d'une salle par ID
     */
    List<Affectation> findBySalleId(Long salleId);
    
    /**
     * Trouver toutes les affectations d'une salle par nom
     */
    List<Affectation> findBySalleNom(String salleNom);
    
    /**
     * Trouver toutes les affectations par statut
     */
    List<Affectation> findByStatus(String status);
    
    /**
     * Trouver toutes les affectations par statut avec tri par jour et heure
     */
    List<Affectation> findByStatusOrderByHoraireJourSemaineAscHoraireHeureDebutAsc(String status);

    /**
     * Affectations approuvées pour une salle et une date donnée
     */
    List<Affectation> findBySalleIdAndDateAndStatus(Long salleId, LocalDate date, String status);

    /**
     * Affectations pour une salle et une date donnée (tous statuts)
     */
    List<Affectation> findBySalleIdAndDate(Long salleId, LocalDate date);

    /**
     * Affectations par utilisateur
     */
    List<Affectation> findByIdUser(Long idUser);
}
