package com.aiservice.service;

import com.aiservice.model.Salle;
import java.util.List;
import java.util.Optional;

public interface SalleService {
    
    /**
     * Récupérer toutes les salles
     */
    List<Salle> getAllSalles();
    
    /**
     * Récupérer une salle par son ID
     */
    Optional<Salle> getSalleById(Long id);
    
    /**
     * Récupérer une salle par son nom
     */
    Optional<Salle> getSalleByNom(String nom);
    
    /**
     * Récupérer toutes les salles par type
     */
    List<Salle> getSallesByType(String type);
    
    /**
     * Récupérer toutes les salles par capacité minimale
     */
    List<Salle> getSallesByCapaciteMinimale(Integer capaciteMinimale);
    
    /**
     * Récupérer toutes les salles par bloc
     */
    List<Salle> getSallesByBloc(String blocNom);
    
    /**
     * Récupérer toutes les salles par étage
     */
    List<Salle> getSallesByEtage(String etageNumero);
    
    /**
     * Rechercher des salles par nom (recherche partielle)
     */
    List<Salle> searchSallesByNom(String nom);
    
    /**
     * Récupérer les salles disponibles pour une capacité donnée
     */
    List<Salle> getSallesDisponibles(Integer capaciteRequise);
    
    /**
     * Récupérer les salles par type et capacité
     */
    List<Salle> getSallesByTypeAndCapacite(String type, Integer capaciteMinimale);
}
