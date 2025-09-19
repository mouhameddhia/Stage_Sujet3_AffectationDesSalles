package com.aiservice.service;

import com.aiservice.model.Matiere;
import java.util.List;
import java.util.Optional;

public interface MatiereService {
    
    /**
     * Récupérer toutes les matières
     */
    List<Matiere> getAllMatieres();
    
    /**
     * Récupérer une matière par son ID
     */
    Optional<Matiere> getMatiereById(Long id);
    
    /**
     * Récupérer une matière par son code
     */
    Optional<Matiere> getMatiereByCode(String code);
    
    /**
     * Récupérer toutes les matières par type
     */
    List<Matiere> getMatieresByType(String type);
    
    /**
     * Récupérer toutes les matières par professeur
     */
    List<Matiere> getMatieresByProfesseur(String professeur);
    
    /**
     * Récupérer toutes les matières par capacité
     */
    List<Matiere> getMatieresByCapacite(Integer capacite);
    
    /**
     * Récupérer toutes les matières par type de salle requise
     */
    List<Matiere> getMatieresByTypeSalleRequise(String typeSalleRequise);
    
    /**
     * Récupérer toutes les matières par priorité
     */
    List<Matiere> getMatieresByPriorite(Integer priorite);
    
    /**
     * Récupérer toutes les matières par niveau
     */
    List<Matiere> getMatieresByNiveau(String niveau);
    
    /**
     * Rechercher des matières par nom (recherche partielle)
     */
    List<Matiere> searchMatieresByNom(String nom);
    
    /**
     * Rechercher des matières par code (recherche partielle)
     */
    List<Matiere> searchMatieresByCode(String code);
    
    /**
     * Créer une nouvelle matière
     */
    Matiere createMatiere(Matiere matiere);
    
    /**
     * Mettre à jour une matière existante
     */
    Matiere updateMatiere(Long id, Matiere matiere);
    
    /**
     * Supprimer une matière
     */
    void deleteMatiere(Long id);
    
    /**
     * Vérifier si une matière existe par son code
     */
    boolean existsByCode(String code);
    
    /**
     * Récupérer toutes les matières par classe
     */
    List<Matiere> getMatieresByClasse(Long classeId);
    
    /**
     * Récupérer toutes les matières par classe
     */
    List<Matiere> getMatieresByClasse(com.aiservice.model.Classe classe);
}
