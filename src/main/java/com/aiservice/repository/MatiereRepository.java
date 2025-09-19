package com.aiservice.repository;

import com.aiservice.model.Matiere;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalTime;
import java.util.List;

@Repository
public interface MatiereRepository extends JpaRepository<Matiere, Long> {
    
    /**
     * Trouver toutes les matières par code
     */
    Matiere findByCode(String code);
    
    /**
     * Trouver toutes les matières par type
     */
    List<Matiere> findByType(String type);
    
    /**
     * Trouver toutes les matières par professeur
     */
    List<Matiere> findByProfesseur(String professeur);
    
    /**
     * Trouver toutes les matières par capacité
     */
    List<Matiere> findByCapacite(Integer capacite);
    
    /**
     * Trouver toutes les matières par type de salle requise
     */
    List<Matiere> findByTypeSalleRequise(String typeSalleRequise);
    
    /**
     * Trouver toutes les matières par priorité
     */
    List<Matiere> findByPriorite(Integer priorite);
    
    /**
     * Trouver toutes les matières par niveau
     */
    List<Matiere> findByNiveau(String niveau);
    
    /**
     * Trouver toutes les matières par nom (recherche partielle)
     */
    List<Matiere> findByNomContainingIgnoreCase(String nom);
    
    /**
     * Trouver toutes les matières par code (recherche partielle)
     */
    List<Matiere> findByCodeContainingIgnoreCase(String code);
    
    /**
     * Trouver toutes les matières par classe
     */
    List<Matiere> findByClasseId(Long classeId);
    
    /**
     * Trouver toutes les matières par classe
     */
    List<Matiere> findByClasse(com.aiservice.model.Classe classe);
}
