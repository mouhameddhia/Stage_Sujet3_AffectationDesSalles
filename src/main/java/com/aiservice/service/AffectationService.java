package com.aiservice.service;

import com.aiservice.model.Affectation;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AffectationService {
    
    /**
     * Récupérer toutes les affectations
     */
    List<Affectation> getAllAffectations();
    
    /**
     * Récupérer une affectation par son ID
     */
    Optional<Affectation> getAffectationById(Long id);
    
    /**
     * Récupérer toutes les affectations d'une classe
     */
    List<Affectation> getAffectationsByClasse(Long classeId);
    
    /**
     * Récupérer toutes les affectations d'une matière
     */
    List<Affectation> getAffectationsByMatiere(Long matiereId);
    
    /**
     * Récupérer toutes les affectations d'un horaire
     */
    List<Affectation> getAffectationsByHoraire(Long horaireId);
    
    /**
     * Récupérer toutes les affectations d'une salle
     */
    List<Affectation> getAffectationsBySalle(Long salleId);
    
    /**
     * Récupérer toutes les affectations par statut
     */
    List<Affectation> getAffectationsByStatus(String status);
    
    /**
     * Récupérer toutes les affectations par date
     */
    List<Affectation> getAffectationsByDate(LocalDate date);
    
    /**
     * Récupérer toutes les affectations par type
     */
    List<Affectation> getAffectationsByType(String typeAffectation);
    
    /**
     * Récupérer toutes les affectations de réunion
     */
    List<Affectation> getReunionAffectations();
    
    /**
     * Récupérer toutes les affectations de cours
     */
    List<Affectation> getCoursAffectations();
    
    /**
     * Récupérer toutes les affectations d'examen
     */
    List<Affectation> getExamenAffectations();
    
    /**
     * Créer une nouvelle affectation
     */
    Affectation createAffectation(Affectation affectation);
    
    /**
     * Mettre à jour une affectation existante
     */
    Affectation updateAffectation(Long id, Affectation affectation);
    
    /**
     * Supprimer une affectation
     */
    void deleteAffectation(Long id);
    
    /**
     * Approuver une affectation
     */
    Affectation approveAffectation(Long id);

    /**
     * Approuver une affectation avec affectation de salle (vérifie les conflits)
     */
    Affectation approveAffectation(Long id, Long assignedSalleId);
    
    /**
     * Rejeter une affectation
     */
    Affectation rejectAffectation(Long id);

    /**
     * Demander des modifications
     */
    Affectation requestChanges(Long id, String comments);

    /**
     * Annuler une affectation
     */
    Affectation cancelAffectation(Long id, String reason);
    
    /**
     * Vérifier si une affectation chevauche une autre
     */
    boolean hasOverlap(Affectation affectation);
    
    /**
     * Récupérer les affectations en conflit pour une salle et un horaire
     */
    List<Affectation> getConflictingAffectations(Long salleId, Long horaireId);

    /**
     * Vérifier un conflit par salle/date/horaire (status APPROVED)
     */
    boolean hasSalleDateHoraireConflict(Long salleId, java.time.LocalDate date, com.aiservice.model.Horaire horaire);
    
    /**
     * Récupérer les affectations disponibles pour une date
     */
    List<Affectation> getAvailableAffectations(LocalDate date);
    
    /**
     * Récupérer les affectations par classe et date
     */
    List<Affectation> getAffectationsByClasseAndDate(Long classeId, LocalDate date);
    
    /**
     * Récupérer les affectations par matière et date
     */
    List<Affectation> getAffectationsByMatiereAndDate(Long matiereId, LocalDate date);

    /**
     * Mettre à jour uniquement la salle d'une affectation
     */
    Affectation updateSalle(Long id, Long salleId);

    /**
     * Mettre à jour la salle pour toutes les affectations d'une classe
     */
    List<Affectation> bulkUpdateSalleByClasse(Long classeId, Long salleId);

    /**
     * Générer intelligemment les salles pour les affectations d'une classe
     * (seulement pour les affectations sans salle assignée)
     */
    List<Affectation> assignSallesIntelligemment(Long classeId);

    /**
     * NOUVELLE MÉTHODE: Assignation intelligente globale pour TOUTES les classes
     * Cette méthode évite vraiment les conflits en traitant toutes les classes ensemble
     * Version corrigée pour éviter les erreurs de compilation
     */
    List<Affectation> assignSallesIntelligemmentGlobal();

    /**
     * Mettre à jour le statut d'une affectation
     */
    Affectation updateStatus(Long id, String status, Long approverId, String reason);

    /**
     * Récupérer les affectations par utilisateur
     */
    List<Affectation> getAffectationsByIdUser(Long idUser);
}
