package com.assignmentservice.controller;

import com.assignmentservice.dto.AffectationRequest;
import com.assignmentservice.dto.AffectationResponse;
import com.assignmentservice.dto.ApprovalRequest;
import com.assignmentservice.service.AffectationManagementService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.RequestMethod;

import java.util.List;
import java.util.Optional;
import java.util.Map;

@RestController
@RequestMapping("/api/affectations")
@CrossOrigin(origins = "http://localhost:3000", allowedHeaders = "*", methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE, RequestMethod.OPTIONS})
public class AffectationManagementController {

    private static final Logger logger = LoggerFactory.getLogger(AffectationManagementController.class);
    
    private final AffectationManagementService affectationManagementService;

    public AffectationManagementController(AffectationManagementService affectationManagementService) {
        this.affectationManagementService = affectationManagementService;
    }

    // Security removed for standalone microservice

    /**
     * GET /api/affectations - Récupérer toutes les affectations approuvées (pour affichage calendrier)
     * Accessible à tous les utilisateurs authentifiés
     */
    @GetMapping
    public ResponseEntity<List<AffectationResponse>> getAllApprovedAffectations() {
        try {
            List<AffectationResponse> affectations = affectationManagementService.getAllApprovedAffectations();
            return ResponseEntity.ok(affectations);
        } catch (Exception e) {
            logger.error("Erreur lors de la récupération des affectations approuvées: {}", e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/conflicts")
    public ResponseEntity<List<AffectationResponse>> getConflicts() {
        // For a minimal standalone, this can be implemented later or via query params; returning 501 for now
        return ResponseEntity.status(501).build();
    }
    
    /**
     * GET /api/affectations/debug - Debug endpoint to test role logic
     */
    @GetMapping("/debug")
    public ResponseEntity<Map<String, Object>> debugInfo() {
        Map<String, Object> debugInfo = Map.of(
            "message", "Affectation service is running",
            "endpoints", List.of(
                "GET /api/affectations - Approved affectations only (for calendar)",
                "GET /api/affectations/all - All affectations (for admin)",
                "GET /api/affectations/pending - Pending affectations only",
                "POST /api/affectations - Create affectation (include userRole field)",
                "POST /api/affectations/{id}/approve - Approve/reject affectation"
            ),
            "roleLogic", Map.of(
                "ADMIN", "Creates approved affectations (appear in calendar immediately)",
                "USER", "Creates pending affectations (hidden from calendar until approved)"
            )
        );
        return ResponseEntity.ok(debugInfo);
    }

    @PostMapping("/resolve-conflicts")
    public ResponseEntity<?> resolveConflicts() {
        // Placeholder endpoint per requirement
        return ResponseEntity.status(501).body("Not Implemented");
    }
    
    /**
     * GET /api/affectations/pending - Récupérer toutes les affectations en attente d'approbation
     * Accessible uniquement aux administrateurs
     */
    @GetMapping("/pending")
    public ResponseEntity<List<AffectationResponse>> getAllPendingAffectations() {
        try {
            List<AffectationResponse> pendingAffectations = affectationManagementService.getAllPendingAffectations();
            return ResponseEntity.ok(pendingAffectations);
        } catch (Exception e) {
            logger.error("Erreur lors de la récupération des affectations en attente: {}", e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }
    
    /**
     * GET /api/affectations/my-pending - Récupérer les affectations en attente de l'utilisateur connecté
     * Accessible à tous les utilisateurs authentifiés
     */
    @GetMapping("/my-pending")
    public ResponseEntity<List<AffectationResponse>> getMyPendingAffectations(@RequestParam(required = false) String requesterId) {
        try {
            List<AffectationResponse> myPendingAffectations = requesterId == null
                ? List.of()
                : affectationManagementService.getPendingAffectationsByUser(requesterId);
            return ResponseEntity.ok(myPendingAffectations);
        } catch (Exception e) {
            logger.error("Erreur lors de la récupération des affectations en attente de l'utilisateur: {}", e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }
    
    /**
     * GET /api/affectations/my-requests - Récupérer toutes les affectations de l'utilisateur connecté
     * Accessible à tous les utilisateurs authentifiés
     */
    @GetMapping("/my-requests")
    public ResponseEntity<List<AffectationResponse>> getMyRequests(@RequestParam(required = false) String requesterId) {
        try {
            if (requesterId == null || requesterId.isEmpty()) {
                return ResponseEntity.ok(List.of());
            }
            
            // Get all affectations for this user (pending, approved, rejected)
            List<AffectationResponse> myRequests = affectationManagementService.getAffectationsByUser(requesterId);
            return ResponseEntity.ok(myRequests);
        } catch (Exception e) {
            logger.error("Erreur lors de la récupération des affectations de l'utilisateur: {}", e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }
    
    /**
     * GET /api/affectations/all - Récupérer toutes les affectations (pour admin)
     */
    @GetMapping("/all")
    public ResponseEntity<List<AffectationResponse>> getAllAffectations() {
        try {
            List<AffectationResponse> allAffectations = affectationManagementService.getAllAffectations();
            return ResponseEntity.ok(allAffectations);
        } catch (Exception e) {
            logger.error("Erreur lors de la récupération de toutes les affectations: {}", e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * GET /api/affectations/{id} - Récupérer une affectation par ID
     * Accessible à tous les utilisateurs authentifiés
     */
    @GetMapping("/{id}")
    public ResponseEntity<AffectationResponse> getAffectationById(@PathVariable Integer id) {
        try {
            Optional<AffectationResponse> affectation = affectationManagementService.getAffectationById(id);
            return affectation.map(ResponseEntity::ok)
                    .orElseGet(() -> ResponseEntity.notFound().build());
        } catch (Exception e) {
            logger.error("Erreur lors de la récupération de l'affectation {}: {}", id, e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * POST /api/affectations - Créer une nouvelle affectation
     * Accessible à tous les utilisateurs authentifiés
     */
    @PostMapping
    public ResponseEntity<?> createAffectation(@Valid @RequestBody AffectationRequest request) {
        try {
            String requesterId = request.getRequesterId() != null ? request.getRequesterId() : "anonymous";
            String userRole = request.getUserRole() != null ? request.getUserRole() : "USER";
            
            // Debug logging
            System.out.println("🔍 Controller received request:");
            System.out.println("  - requesterId: " + requesterId);
            System.out.println("  - userRole: " + userRole);
            System.out.println("  - request.userRole: " + request.getUserRole());
            
            logger.info("Création d'affectation - Utilisateur: {}, Rôle: {}, Données: date={}, heureDebut={}, heureFin={}, typeActivite={}, idSalle={}", 
                requesterId, userRole, request.getDate(), request.getHeureDebut(), request.getHeureFin(), 
                request.getTypeActivite(), request.getIdSalle());
            
            AffectationResponse response = affectationManagementService.createAffectation(request, requesterId, userRole);
            
            String statusMessage = "approved".equals(response.getStatus()) ? 
                "Affectation créée et approuvée avec succès" : 
                "Affectation créée et en attente d'approbation";
            
            logger.info("Affectation créée avec succès - ID: {}, Statut: {}", response.getIdaffectation(), response.getStatus());
            
            return ResponseEntity.ok(Map.of(
                "affectation", response,
                "message", statusMessage,
                "status", response.getStatus()
            ));
            
        } catch (RuntimeException e) {
            logger.error("Erreur de validation lors de la création d'affectation: {}", e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            logger.error("Erreur inattendue lors de la création d'affectation", e);
            return ResponseEntity.internalServerError().body("Erreur lors de la création de l'affectation");
        }
    }
    
    /**
     * POST /api/affectations/approve - Approuver une affectation
     * Accessible uniquement aux administrateurs
     */
    @PostMapping("/approve")
    public ResponseEntity<?> approveAffectation(@RequestBody Map<String, Object> request) {
        try {
            Integer id = Integer.valueOf(request.get("id").toString());
            String approverId = request.get("approverId") != null ? request.get("approverId").toString() : "admin";
            
            logger.info("Approbation - Affectation: {}, Approver: {}", id, approverId);
            
            AffectationResponse response = affectationManagementService.approveOrRejectAffectation(
                id, 
                "approve", 
                approverId, 
                null
            );
            
            logger.info("Approbation terminée - Affectation: {}, Nouveau statut: {}", 
                id, response.getStatus());
            
            return ResponseEntity.ok(Map.of(
                "affectation", response,
                "message", "Affectation approuvée avec succès",
                "status", response.getStatus()
            ));
            
        } catch (RuntimeException e) {
            logger.error("Erreur lors de l'approbation: {}", e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            logger.error("Erreur inattendue lors de l'approbation", e);
            return ResponseEntity.internalServerError().body("Erreur lors de l'approbation");
        }
    }
    
    /**
     * POST /api/affectations/reject - Rejeter une affectation
     * Accessible uniquement aux administrateurs
     */
    @PostMapping("/reject")
    public ResponseEntity<?> rejectAffectation(@RequestBody Map<String, Object> request) {
        try {
            Integer id = Integer.valueOf(request.get("id").toString());
            String approverId = request.get("approverId") != null ? request.get("approverId").toString() : "admin";
            String rejectionReason = request.get("rejectionReason") != null ? request.get("rejectionReason").toString() : "Rejeté par l'administrateur";
            
            logger.info("Rejet - Affectation: {}, Approver: {}, Raison: {}", id, approverId, rejectionReason);
            
            AffectationResponse response = affectationManagementService.approveOrRejectAffectation(
                id, 
                "reject", 
                approverId, 
                rejectionReason
            );
            
            logger.info("Rejet terminé - Affectation: {}, Nouveau statut: {}", 
                id, response.getStatus());
            
            return ResponseEntity.ok(Map.of(
                "affectation", response,
                "message", "Affectation rejetée avec succès",
                "status", response.getStatus()
            ));
            
        } catch (RuntimeException e) {
            logger.error("Erreur lors du rejet: {}", e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            logger.error("Erreur inattendue lors du rejet", e);
            return ResponseEntity.internalServerError().body("Erreur lors du rejet");
        }
    }

    /**
     * PUT /api/affectations/{id} - Modifier une affectation existante
     * Accessible uniquement aux administrateurs
     */
    @PutMapping("/{id}")
    public ResponseEntity<?> updateAffectation(@PathVariable Integer id, @Valid @RequestBody AffectationRequest request) {
        try {
            logger.info("Modification d'affectation - ID: {}, Données: date={}, heureDebut={}, heureFin={}, typeActivite={}, idSalle={}", 
                id, request.getDate(), request.getHeureDebut(), request.getHeureFin(), 
                request.getTypeActivite(), request.getIdSalle());
            
            AffectationResponse response = affectationManagementService.updateAffectation(id, request);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            logger.error("Erreur lors de la modification de l'affectation {}: {}", id, e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            logger.error("Erreur inattendue lors de la modification de l'affectation", e);
            return ResponseEntity.internalServerError().body("Erreur lors de la modification de l'affectation");
        }
    }

    /**
     * DELETE /api/affectations/{id} - Supprimer une affectation
     * Accessible uniquement aux administrateurs
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteAffectation(@PathVariable Integer id) {
        try {
            logger.info("Suppression d'affectation - ID: {}", id);
            affectationManagementService.deleteAffectation(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            logger.error("Erreur lors de la suppression de l'affectation {}: {}", id, e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            logger.error("Erreur inattendue lors de la suppression de l'affectation", e);
            return ResponseEntity.internalServerError().body("Erreur lors de la suppression de l'affectation");
        }
    }
} 