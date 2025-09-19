package com.aiservice.repository;

import com.aiservice.model.Salle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SalleRepository extends JpaRepository<Salle, Long> {
    
    /**
     * Trouver une salle par son nom
     */
    Salle findByNom(String nom);
    
    /**
     * Trouver toutes les salles par type
     */
    List<Salle> findByType(String type);
    
    /**
     * Trouver toutes les salles par capacité minimale
     */
    List<Salle> findByCapaciteGreaterThanEqual(Integer capaciteMinimale);
    
    /**
     * Trouver toutes les salles par étage
     */
    List<Salle> findByIdetage(Long idetage);
    
    /**
     * Rechercher des salles par nom (recherche partielle)
     */
    List<Salle> findByNomContainingIgnoreCase(String nom);
    
    /**
     * Trouver toutes les salles par type et capacité minimale
     */
    List<Salle> findByTypeAndCapaciteGreaterThanEqual(String type, Integer capaciteMinimale);
}
