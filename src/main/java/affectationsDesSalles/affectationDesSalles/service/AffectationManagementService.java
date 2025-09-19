package com.assignmentservice.service;

import com.assignmentservice.dto.AffectationRequest;
import com.assignmentservice.dto.AffectationResponse;
import com.assignmentservice.model.Affectation;
import com.assignmentservice.repository.AffectationRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class AffectationManagementService {

    private final AffectationRepository affectationRepository;

    public AffectationManagementService(AffectationRepository affectationRepository) {
        this.affectationRepository = affectationRepository;
    }

    /**
     * Récupère toutes les affectations approuvées avec les informations de salle
     */
    public List<AffectationResponse> getAllApprovedAffectations() {
        return affectationRepository.findAllApprovedOrdered()
                .stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }
    
    /**
     * Récupère toutes les affectations (pour admin)
     */
    public List<AffectationResponse> getAllAffectations() {
        return affectationRepository.findAllOrdered()
                .stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }
    
    /**
     * Récupère toutes les affectations en attente d'approbation (pour les admins)
     */
    public List<AffectationResponse> getAllPendingAffectations() {
        return affectationRepository.findAllPendingOrdered()
                .stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }
    
    /**
     * Récupère les affectations en attente d'approbation pour un utilisateur spécifique
     */
    public List<AffectationResponse> getPendingAffectationsByUser(String requesterId) {
        return affectationRepository.findPendingByRequesterId(requesterId)
                .stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }
    
    /**
     * Récupère toutes les affectations d'un utilisateur spécifique (tous statuts)
     */
    public List<AffectationResponse> getAffectationsByUser(String requesterId) {
        return affectationRepository.findByRequesterId(requesterId)
                .stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Récupère une affectation par son ID
     */
    public Optional<AffectationResponse> getAffectationById(Integer id) {
        return affectationRepository.findById(id)
                .map(this::convertToResponse);
    }

    /**
     * Crée une nouvelle affectation avec validation des conflits
     */
    public AffectationResponse createAffectation(AffectationRequest request, String requesterId, String userRole) {
        // Debug logging
        System.out.println("🔍 Backend received request:");
        System.out.println("  - requesterId: " + requesterId);
        System.out.println("  - userRole: " + userRole);
        System.out.println("  - request.userRole: " + request.getUserRole());
        
        // Validation des données
        validateAffectationRequest(request);

        // Déterminer le statut initial basé sur le rôle
        String initialStatus = "ADMIN".equals(userRole) ? "approved" : "pending";
        System.out.println("🔍 Setting initial status to: " + initialStatus);
        
        // Vérification des conflits horaires seulement pour les affectations approuvées
        if ("approved".equals(initialStatus)) {
            List<Affectation> conflicts = affectationRepository.findConflictingAffectations(
                    request.getIdSalle(),
                    request.getDate(),
                    request.getHeureDebut(),
                    request.getHeureFin(),
                    null // Pas d'ID pour une nouvelle affectation
            );
            
            if (!conflicts.isEmpty()) {
                throw new RuntimeException("Conflit horaire détecté. La salle est déjà réservée pour ce créneau.");
            }
        }
        
        // Création de l'affectation
        Affectation affectation = new Affectation();
        affectation.setDate(request.getDate());
        affectation.setHeuredebut(request.getHeureDebut());
        affectation.setHeurefin(request.getHeureFin());
        affectation.setTypeactivite(request.getTypeActivite());
        affectation.setSalleId(request.getIdSalle());
        affectation.setStatus(initialStatus);
        affectation.setRequesterId(requesterId);
        affectation.setRequestTime(LocalDateTime.now());
        
        // Si c'est un admin, marquer comme approuvé immédiatement
        if ("ADMIN".equals(userRole)) {
            affectation.setApproverId(requesterId);
            affectation.setApprovalTime(LocalDateTime.now());
            System.out.println("✅ Admin affectation - setting to approved");
        } else {
            System.out.println("⏳ User affectation - setting to pending");
        }
        
        Affectation savedAffectation = affectationRepository.save(affectation);
        System.out.println("💾 Saved affectation with status: " + savedAffectation.getStatus());
        return convertToResponse(savedAffectation);
    }
    
    /**
     * Approuve ou rejette une affectation (admin seulement)
     */
    public AffectationResponse approveOrRejectAffectation(Integer affectationId, String action, 
                                                         String approverId, String rejectionReason) {
        Affectation affectation = affectationRepository.findById(affectationId)
                .orElseThrow(() -> new RuntimeException("Affectation non trouvée avec l'ID: " + affectationId));
        
        if (!"pending".equals(affectation.getStatus())) {
            throw new RuntimeException("Cette affectation n'est pas en attente d'approbation");
        }
        
        if ("approve".equals(action)) {
            // Vérifier les conflits avant d'approuver
            List<Affectation> conflicts = affectationRepository.findConflictingAffectations(
                    affectation.getSalleId(),
                    affectation.getDate(),
                    affectation.getHeuredebut(),
                    affectation.getHeurefin(),
                    affectation.getIdaffectation()
            );
            
            if (!conflicts.isEmpty()) {
                throw new RuntimeException("Impossible d'approuver: conflit horaire détecté");
            }
            
            affectation.setStatus("approved");
            affectation.setApproverId(approverId);
            affectation.setApprovalTime(LocalDateTime.now());
            
        } else if ("reject".equals(action)) {
            affectation.setStatus("rejected");
            affectation.setApproverId(approverId);
            affectation.setApprovalTime(LocalDateTime.now());
            affectation.setRejectionReason(rejectionReason);
            
        } else {
            throw new RuntimeException("Action invalide. Utilisez 'approve' ou 'reject'");
        }
        
        Affectation savedAffectation = affectationRepository.save(affectation);
        return convertToResponse(savedAffectation);
    }

    /**
     * Met à jour une affectation existante avec validation des conflits
     */
    public AffectationResponse updateAffectation(Integer id, AffectationRequest request) {
        // Validation des données
        validateAffectationRequest(request);
        
        // Vérification de l'existence de l'affectation
        Affectation existingAffectation = affectationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Affectation non trouvée avec l'ID: " + id));
        
        // Vérification des conflits horaires (en excluant l'affectation en cours de modification)
        List<Affectation> conflicts = affectationRepository.findConflictingAffectations(
                request.getIdSalle(),
                request.getDate(),
                request.getHeureDebut(),
                request.getHeureFin(),
                id // Exclut l'affectation en cours de modification
        );
        
        if (!conflicts.isEmpty()) {
            throw new RuntimeException("Conflit horaire détecté. La salle est déjà réservée pour ce créneau.");
        }
        
        // Mise à jour de l'affectation
        existingAffectation.setDate(request.getDate());
        existingAffectation.setHeuredebut(request.getHeureDebut());
        existingAffectation.setHeurefin(request.getHeureFin());
        existingAffectation.setTypeactivite(request.getTypeActivite());
        existingAffectation.setSalleId(request.getIdSalle());
        
        Affectation savedAffectation = affectationRepository.save(existingAffectation);
        return convertToResponse(savedAffectation);
    }

    /**
     * Supprime une affectation
     */
    public void deleteAffectation(Integer id) {
        if (!affectationRepository.existsById(id)) {
            throw new RuntimeException("Affectation non trouvée avec l'ID: " + id);
        }
        affectationRepository.deleteById(id);
    }

    /**
     * Valide les données d'une requête d'affectation
     */
    private void validateAffectationRequest(AffectationRequest request) {
        // Validation de la date (pas de restriction sur les week-ends)
        if (request.getDate() == null) {
            throw new RuntimeException("La date est requise");
        }
        
        if (request.getDate().isBefore(LocalDate.now())) {
            throw new RuntimeException("La date ne peut pas être dans le passé");
        }
        
        // Validation des heures
        if (request.getHeureDebut() == null || request.getHeureFin() == null) {
            throw new RuntimeException("Les heures de début et de fin sont requises");
        }
        
        if (request.getHeureFin().isBefore(request.getHeureDebut()) || 
            request.getHeureFin().equals(request.getHeureDebut())) {
            throw new RuntimeException("L'heure de fin doit être postérieure à l'heure de début");
        }
        
        // Validation du type d'activité
        if (request.getTypeActivite() == null || request.getTypeActivite().trim().isEmpty()) {
            throw new RuntimeException("Le type d'activité est requis");
        }
        
        // Validation de l'ID de salle
        if (request.getIdSalle() == null) {
            throw new RuntimeException("L'ID de la salle est requis");
        }
    }

    /**
     * Convertit une entité Affectation en DTO de réponse
     */
    private AffectationResponse convertToResponse(Affectation affectation) {
        return new AffectationResponse(
                affectation.getIdaffectation(),
                affectation.getDate(),
                affectation.getHeuredebut(),
                affectation.getHeurefin(),
                affectation.getTypeactivite(),
                affectation.getSalleId(),
                null,
                null,
                null,
                affectation.getStatus(),
                affectation.getRequesterId(),
                affectation.getRequestTime(),
                affectation.getApproverId(),
                affectation.getApprovalTime(),
                affectation.getRejectionReason()
        );
    }
} 