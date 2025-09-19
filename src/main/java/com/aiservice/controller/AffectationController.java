package com.aiservice.controller;

import com.aiservice.dto.CreateAffectationRequest;
import com.aiservice.dto.ApproveAffectationRequest;
import com.aiservice.dto.RefuseAffectationRequest;
import com.aiservice.dto.RequestChangesAffectationRequest;
import com.aiservice.dto.CreateAffectationRequestRequest;
import com.aiservice.dto.UpdateAffectationRequest;
import com.aiservice.model.Affectation;
import com.aiservice.model.Classe;
import com.aiservice.model.Horaire;
import com.aiservice.model.Matiere;
import com.aiservice.model.Salle;
import com.aiservice.service.AffectationService;
import com.aiservice.service.ClasseService;
import com.aiservice.service.HoraireService;
import com.aiservice.service.MatiereService;
import com.aiservice.service.SalleService;
import com.aiservice.service.GeminiSmartRoomService;
import com.aiservice.service.AffectationRequestService;
import com.aiservice.dto.CreateAffectationRequestRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.aiservice.dto.UpdateAffectationSalleRequest;
import com.aiservice.dto.UpdateClasseSalleRequest;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/affectations")
public class AffectationController {

    @Autowired
    private AffectationService affectationService;
    
    @Autowired
    private ClasseService classeService;
    
    @Autowired
    private MatiereService matiereService;
    
    @Autowired
    private HoraireService horaireService;
    
    @Autowired
    private SalleService salleService;
    
    @Autowired
    private GeminiSmartRoomService geminiSmartRoomService;

    @Autowired
    private AffectationRequestService affectationRequestService;

    /**
     * Récupérer toutes les affectations
     */
    @GetMapping
    public ResponseEntity<?> getAllAffectations() {
        try {
            List<com.aiservice.model.Affectation> affectations = affectationService.getAllAffectations();
            System.out.println("📋 " + affectations.size() + " affectations trouvées globalement");

            // Mapper les affectations avec les noms de salles
            List<Map<String, Object>> response = new java.util.ArrayList<>();
            
            for (com.aiservice.model.Affectation a : affectations) {
                try {
                    Map<String, Object> affectationMap = new java.util.HashMap<>();
                    affectationMap.put("id", a.getId());
                    affectationMap.put("classeId", a.getClasse() != null ? a.getClasse().getId() : null);
                    affectationMap.put("date", a.getDate() != null ? a.getDate().toString() : null);
                    affectationMap.put("status", a.getStatus());
                    affectationMap.put("typeAffectation", a.getTypeAffectation());
                    
                    // Matière
                    if (a.getMatiere() != null) {
                        affectationMap.put("matiereId", a.getMatiere().getId());
                        affectationMap.put("matiereNom", a.getMatiere().getNom());
                    } else {
                        affectationMap.put("matiereId", null);
                        affectationMap.put("matiereNom", null);
                    }
                    
                    // Salle - CORRECTION: Récupérer le nom même si la relation n'est pas chargée
                    if (a.getSalle() != null) {
                        affectationMap.put("salleId", a.getSalle().getId());
                        affectationMap.put("salleNom", a.getSalle().getNom());
                    } else if (a.getSalleId() != null) {
                        // Si la relation n'est pas chargée mais qu'on a l'ID, récupérer le nom
                        affectationMap.put("salleId", a.getSalleId());
                        try {
                            Optional<Salle> salle = salleService.getSalleById(a.getSalleId());
                            affectationMap.put("salleNom", salle.map(Salle::getNom).orElse("Salle inconnue"));
                        } catch (Exception e) {
                            affectationMap.put("salleNom", "Salle inconnue");
                        }
                    } else {
                        affectationMap.put("salleId", null);
                        affectationMap.put("salleNom", null);
                    }
                    
                    // Horaire
                    if (a.getHoraire() != null) {
                        Map<String, Object> horaireMap = new java.util.HashMap<>();
                        horaireMap.put("id", a.getHoraire().getId());
                        horaireMap.put("jourSemaine", a.getHoraire().getJourSemaine());
                        horaireMap.put("heureDebut", a.getHoraire().getHeureDebut() != null ? a.getHoraire().getHeureDebut().toString() : null);
                        horaireMap.put("heureFin", a.getHoraire().getHeureFin() != null ? a.getHoraire().getHeureFin().toString() : null);
                        affectationMap.put("horaire", horaireMap);
                    } else {
                        affectationMap.put("horaire", null);
                    }
                    
                    response.add(affectationMap);
                    
                } catch (Exception e) {
                    System.err.println("❌ Erreur lors du mapping de l'affectation " + a.getId() + ": " + e.getMessage());
                    // Continuer avec les autres affectations
                }
            }

            System.out.println("✅ " + response.size() + " affectations mappées avec succès");
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            System.err.println("❌ Erreur dans getAllAffectations: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erreur lors de la récupération des affectations", "message", e.getMessage()));
        }
    }
    /**
     * Soumettre une demande d'affectation (ne crée pas une affectation calendrier)
     */
    @PostMapping("/request")
    public ResponseEntity<?> createAffectationRequest(@RequestBody CreateAffectationRequestRequest request) {
        try {
            var saved = affectationRequestService.create(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/requests")
    public ResponseEntity<?> listAffectationRequests() {
        return ResponseEntity.ok(affectationRequestService.listAll());
    }

    @PutMapping("/requests/{id}/approve")
    public ResponseEntity<?> approveAffectationRequest(@PathVariable Long id, @RequestBody(required = false) Map<String, Object> body) {
        try {
            Long assignedSalleId = null;
            if (body != null && body.get("assignedSalleId") != null) {
                assignedSalleId = Long.valueOf(body.get("assignedSalleId").toString());
            }
            var saved = affectationRequestService.approve(id, assignedSalleId);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/requests/{id}/reject")
    public ResponseEntity<?> rejectAffectationRequest(@PathVariable Long id, @RequestBody(required = false) Map<String, Object> body) {
        try {
            String reason = body != null && body.get("reason") != null ? body.get("reason").toString() : null;
            var saved = affectationRequestService.refuse(id, reason);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/my-requests")
    public ResponseEntity<?> getMyRequests(@RequestParam(required = false) Long requesterId) {
        try {
            // Si requesterId est fourni, filtrer par utilisateur
            if (requesterId != null) {
                var affectations = affectationService.getAffectationsByIdUser(requesterId);
                return ResponseEntity.ok(affectations);
            }
            // Sinon, retourner toutes les demandes
            var requests = affectationRequestService.listAll();
            return ResponseEntity.ok(requests);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/my-requests/{requesterId}")
    public ResponseEntity<?> getMyRequestsByPath(@PathVariable Long requesterId) {
        try {
            var affectations = affectationService.getAffectationsByIdUser(requesterId);
            return ResponseEntity.ok(affectations);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/requester/{requesterId}")
    public ResponseEntity<?> getRequestsByRequester(@PathVariable Long requesterId) {
        try {
            var affectations = affectationService.getAffectationsByIdUser(requesterId);
            return ResponseEntity.ok(affectations);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Récupérer une affectation par son ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<?> getAffectationById(@PathVariable Long id) {
        try {
            Optional<com.aiservice.model.Affectation> affectationOpt = affectationService.getAffectationById(id);
            if (affectationOpt.isEmpty()) {
                return ResponseEntity.notFound().build();
            }
            
            com.aiservice.model.Affectation a = affectationOpt.get();
            
            // Mapper l'affectation avec les noms de salles
            Map<String, Object> affectationMap = new java.util.HashMap<>();
            affectationMap.put("id", a.getId());
            affectationMap.put("classeId", a.getClasse() != null ? a.getClasse().getId() : null);
            affectationMap.put("date", a.getDate() != null ? a.getDate().toString() : null);
            affectationMap.put("status", a.getStatus());
            affectationMap.put("typeAffectation", a.getTypeAffectation());
            
            // Matière
            if (a.getMatiere() != null) {
                affectationMap.put("matiereId", a.getMatiere().getId());
                affectationMap.put("matiereNom", a.getMatiere().getNom());
            } else {
                affectationMap.put("matiereId", null);
                affectationMap.put("matiereNom", null);
            }
            
            // Salle - CORRECTION: Récupérer le nom même si la relation n'est pas chargée
            if (a.getSalle() != null) {
                affectationMap.put("salleId", a.getSalle().getId());
                affectationMap.put("salleNom", a.getSalle().getNom());
                affectationMap.put("salle", a.getSalle()); // Objet complet
            } else if (a.getSalleId() != null) {
                // Si la relation n'est pas chargée mais qu'on a l'ID, récupérer le nom
                affectationMap.put("salleId", a.getSalleId());
                try {
                    Optional<Salle> salle = salleService.getSalleById(a.getSalleId());
                    if (salle.isPresent()) {
                        affectationMap.put("salleNom", salle.get().getNom());
                        affectationMap.put("salle", salle.get()); // Objet complet
                    } else {
                        affectationMap.put("salleNom", "Salle inconnue");
                        affectationMap.put("salle", null);
                    }
                } catch (Exception e) {
                    affectationMap.put("salleNom", "Salle inconnue");
                    affectationMap.put("salle", null);
                }
            } else {
                affectationMap.put("salleId", null);
                affectationMap.put("salleNom", null);
                affectationMap.put("salle", null);
            }
            
            // Horaire
            if (a.getHoraire() != null) {
                Map<String, Object> horaireMap = new java.util.HashMap<>();
                horaireMap.put("id", a.getHoraire().getId());
                horaireMap.put("jourSemaine", a.getHoraire().getJourSemaine());
                horaireMap.put("heureDebut", a.getHoraire().getHeureDebut() != null ? a.getHoraire().getHeureDebut().toString() : null);
                horaireMap.put("heureFin", a.getHoraire().getHeureFin() != null ? a.getHoraire().getHeureFin().toString() : null);
                affectationMap.put("horaire", horaireMap);
            } else {
                affectationMap.put("horaire", null);
            }
            
            return ResponseEntity.ok(affectationMap);
            
        } catch (Exception e) {
            System.err.println("❌ Erreur dans getAffectationById: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erreur lors de la récupération de l'affectation", "message", e.getMessage()));
        }
    }

    /**
     * Récupérer toutes les affectations d'une classe
     */
    @GetMapping("/classe/{classeId}")
    public ResponseEntity<?> getAffectationsByClasse(@PathVariable Long classeId) {
        System.out.println("🔍 getAffectationsByClasse appelé avec classeId: " + classeId);
        
        try {
            // Vérifier d'abord si la classe existe
            Optional<Classe> classe = classeService.getClasseById(classeId);
            if (classe.isEmpty()) {
                System.out.println("❌ Classe non trouvée avec l'ID: " + classeId);
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Classe non trouvée", "classeId", classeId));
            }
            
            System.out.println("✅ Classe trouvée: " + classe.get().getNom());
            
            // Récupérer les affectations
        List<com.aiservice.model.Affectation> list = affectationService.getAffectationsByClasse(classeId);
            System.out.println("📋 " + list.size() + " affectations trouvées pour la classe " + classeId);

            // Version simplifiée pour éviter les erreurs
            List<Map<String, Object>> response = new java.util.ArrayList<>();
            
            for (com.aiservice.model.Affectation a : list) {
                try {
                    Map<String, Object> affectationMap = new java.util.HashMap<>();
                    affectationMap.put("id", a.getId());
                    affectationMap.put("classeId", classeId);
                    affectationMap.put("date", a.getDate() != null ? a.getDate().toString() : null);
                    affectationMap.put("status", a.getStatus());
                    affectationMap.put("typeAffectation", a.getTypeAffectation());
                    
                    // Matière
                    if (a.getMatiere() != null) {
                        affectationMap.put("matiereId", a.getMatiere().getId());
                        affectationMap.put("matiere_id", a.getMatiere().getId());
                        affectationMap.put("matiereNom", a.getMatiere().getNom());
                    } else {
                        affectationMap.put("matiereId", null);
                        affectationMap.put("matiere_id", null);
                        affectationMap.put("matiereNom", null);
                    }
                    
                    // Salle
                    if (a.getSalle() != null) {
                        affectationMap.put("salleId", a.getSalle().getId());
                        affectationMap.put("salleNom", a.getSalle().getNom());
                    } else {
                        affectationMap.put("salleId", a.getSalleId());
                        affectationMap.put("salleNom", null);
                    }
                    
                    // Horaire
            if (a.getHoraire() != null) {
                        Map<String, Object> horaireMap = new java.util.HashMap<>();
                        horaireMap.put("id", a.getHoraire().getId());
                        horaireMap.put("jourSemaine", a.getHoraire().getJourSemaine());
                        horaireMap.put("heureDebut", a.getHoraire().getHeureDebut() != null ? a.getHoraire().getHeureDebut().toString() : null);
                        horaireMap.put("heureFin", a.getHoraire().getHeureFin() != null ? a.getHoraire().getHeureFin().toString() : null);
                        affectationMap.put("horaire", horaireMap);
                    } else {
                        affectationMap.put("horaire", null);
                    }
                    
                    response.add(affectationMap);
                    
                } catch (Exception e) {
                    System.err.println("❌ Erreur lors du mapping de l'affectation " + a.getId() + ": " + e.getMessage());
                    // Continuer avec les autres affectations
                }
            }

            System.out.println("✅ " + response.size() + " affectations mappées avec succès");
        return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            System.err.println("❌ Erreur dans getAffectationsByClasse: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of(
                        "error", "Erreur lors de la récupération des affectations",
                        "message", e.getMessage(),
                        "classeId", classeId
                    ));
        }
    }

    /**
     * Récupérer toutes les affectations d'une matière
     */
    @GetMapping("/matiere/{matiereId}")
    public ResponseEntity<List<Affectation>> getAffectationsByMatiere(@PathVariable Long matiereId) {
        return ResponseEntity.ok(affectationService.getAffectationsByMatiere(matiereId));
    }

    /**
     * Récupérer toutes les affectations d'un horaire
     */
    @GetMapping("/horaire/{horaireId}")
    public ResponseEntity<List<Affectation>> getAffectationsByHoraire(@PathVariable Long horaireId) {
        return ResponseEntity.ok(affectationService.getAffectationsByHoraire(horaireId));
    }

    /**
     * Récupérer toutes les affectations d'une salle
     */
    @GetMapping("/salle/{salleId}")
    public ResponseEntity<List<Affectation>> getAffectationsBySalle(@PathVariable Long salleId) {
        return ResponseEntity.ok(affectationService.getAffectationsBySalle(salleId));
    }

    /**
     * Récupérer toutes les affectations par statut
     */
    @GetMapping("/status/{status}")
    public ResponseEntity<List<Affectation>> getAffectationsByStatus(@PathVariable String status) {
        return ResponseEntity.ok(affectationService.getAffectationsByStatus(status));
    }

    /**
     * Récupérer toutes les affectations par date
     */
    @GetMapping("/date/{date}")
    public ResponseEntity<List<Affectation>> getAffectationsByDate(@PathVariable LocalDate date) {
        return ResponseEntity.ok(affectationService.getAffectationsByDate(date));
    }

    /**
     * Récupérer toutes les affectations par type
     */
    @GetMapping("/type/{type}")
    public ResponseEntity<List<Affectation>> getAffectationsByType(@PathVariable String type) {
        return ResponseEntity.ok(affectationService.getAffectationsByType(type));
    }

    /**
     * Récupérer toutes les affectations de réunion
     */
    @GetMapping("/reunions")
    public ResponseEntity<List<Affectation>> getReunionAffectations() {
        return ResponseEntity.ok(affectationService.getReunionAffectations());
    }

    /**
     * Récupérer toutes les affectations de cours
     */
    @GetMapping("/cours")
    public ResponseEntity<List<Affectation>> getCoursAffectations() {
        return ResponseEntity.ok(affectationService.getCoursAffectations());
    }

    /**
     * Récupérer toutes les affectations d'examen
     */
    @GetMapping("/examens")
    public ResponseEntity<List<Affectation>> getExamenAffectations() {
        return ResponseEntity.ok(affectationService.getExamenAffectations());
    }

    /**
     * Récupérer les affectations par classe et date
     */
    @GetMapping("/classe/{classeId}/date/{date}")
    public ResponseEntity<List<Affectation>> getAffectationsByClasseAndDate(
            @PathVariable Long classeId, @PathVariable LocalDate date) {
        return ResponseEntity.ok(affectationService.getAffectationsByClasseAndDate(classeId, date));
    }

    /**
     * Récupérer les affectations par matière et date
     */
    @GetMapping("/matiere/{matiereId}/date/{date}")
    public ResponseEntity<List<Affectation>> getAffectationsByMatiereAndDate(
            @PathVariable Long matiereId, @PathVariable LocalDate date) {
        return ResponseEntity.ok(affectationService.getAffectationsByMatiereAndDate(matiereId, date));
    }

    /**
     * Récupérer les affectations disponibles pour une date
     */
    @GetMapping("/disponibles/{date}")
    public ResponseEntity<List<Affectation>> getAvailableAffectations(@PathVariable LocalDate date) {
        return ResponseEntity.ok(affectationService.getAvailableAffectations(date));
    }

    /**
     * Récupérer les affectations en conflit
     */
    @GetMapping("/conflits/salle/{salleId}/horaire/{horaireId}")
    public ResponseEntity<List<Affectation>> getConflictingAffectations(
            @PathVariable Long salleId, @PathVariable Long horaireId) {
        return ResponseEntity.ok(affectationService.getConflictingAffectations(salleId, horaireId));
    }

    /**
     * Vérifier si une affectation chevauche une autre
     */
    @PostMapping("/check-overlap")
    public ResponseEntity<Boolean> checkOverlap(@RequestBody @Valid CreateAffectationRequest request) {
        try {
            Affectation affectation = createAffectationFromRequest(request);
            boolean hasOverlap = affectationService.hasOverlap(affectation);
            return ResponseEntity.ok(hasOverlap);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(null);
        }
    }

    /**
     * Créer une nouvelle affectation
     */
    @PostMapping
    public ResponseEntity<?> createAffectation(@RequestBody @Valid CreateAffectationRequest request) {
        try {
            // Log the incoming request for debugging
            System.out.println("Creating affectation with request: " + request);
            
            Affectation affectation = createAffectationFromRequest(request);
            Affectation createdAffectation = affectationService.createAffectation(affectation);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdAffectation);
        } catch (Exception e) {
            System.err.println("Error creating affectation: " + e.getMessage());
            e.printStackTrace();
            java.util.Map<String, Object> errorBody = new java.util.HashMap<>();
            errorBody.put("message", "Erreur lors de la création: " + e.getMessage());
            errorBody.put("type", e.getClass().getSimpleName());
            errorBody.put("timestamp", java.time.OffsetDateTime.now().toString());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .header("X-Error", "Erreur lors de la création: " + e.getMessage())
                .body(errorBody);
        }
    }

    /**
     * Mettre à jour une affectation existante
     */
    @PutMapping("/{id}")
    public ResponseEntity<?> updateAffectation(@PathVariable Long id, @RequestBody Map<String, Object> requestBody) {
        try {
            // Check if this is a status update
            if (requestBody.containsKey("status")) {
                String status = requestBody.get("status").toString();
                Long approverId = requestBody.get("approverId") != null ? 
                    Long.valueOf(requestBody.get("approverId").toString()) : null;
                String reason = requestBody.get("reason") != null ? 
                    requestBody.get("reason").toString() : null;
                
                Affectation updatedAffectation = affectationService.updateStatus(id, status, approverId, reason);
                return ResponseEntity.ok(updatedAffectation);
            }
            
            // Otherwise, handle as regular update
            Optional<Affectation> existingAffectation = affectationService.getAffectationById(id);
            if (existingAffectation.isEmpty()) {
                return ResponseEntity.notFound().build();
            }
            
            // Convert Map to CreateAffectationRequest for backward compatibility
            CreateAffectationRequest request = new CreateAffectationRequest();
            if (requestBody.get("classeId") != null) request.setClasseId(Long.valueOf(requestBody.get("classeId").toString()));
            if (requestBody.get("matiereId") != null) request.setMatiereId(Long.valueOf(requestBody.get("matiereId").toString()));
            if (requestBody.get("horaireId") != null) request.setHoraireId(Long.valueOf(requestBody.get("horaireId").toString()));
            if (requestBody.get("salleId") != null) request.setSalleId(Long.valueOf(requestBody.get("salleId").toString()));
            if (requestBody.get("date") != null) request.setDate(LocalDate.parse(requestBody.get("date").toString()));
            if (requestBody.get("status") != null) request.setStatus(requestBody.get("status").toString());
            if (requestBody.get("estReunion") != null) request.setEstReunion(Boolean.valueOf(requestBody.get("estReunion").toString()));
            if (requestBody.get("typeAffectation") != null) request.setTypeAffectation(requestBody.get("typeAffectation").toString());
            
            Affectation affectation = createAffectationFromRequest(request);
            affectation.setId(id);
            
            Affectation updatedAffectation = affectationService.updateAffectation(id, affectation);
            return ResponseEntity.ok(updatedAffectation);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Mettre à jour uniquement la salle d'une affectation
     */
    @PatchMapping("/{id}/salle")
    public ResponseEntity<Affectation> updateAffectationSalle(@PathVariable Long id,
                                                              @RequestBody @Valid UpdateAffectationSalleRequest request) {
        try {
            Affectation updated = affectationService.updateSalle(id, request.getSalleId());
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .header("X-Error", e.getMessage())
                    .body(null);
        }
    }

    /**
     * Mettre à jour la salle pour toutes les affectations d'une classe
     */
    @PatchMapping("/classe/{classeId}/salle")
    public ResponseEntity<List<Affectation>> bulkUpdateAffectationSalleByClasse(
            @PathVariable Long classeId,
            @RequestBody Map<String, Object> requestMap) {
        try {
            System.out.println("=== BULK UPDATE SALLE DEBUG ===");
            System.out.println("Classe ID: " + classeId);
            System.out.println("Request Map: " + requestMap);
            
            // Validation manuelle
            if (requestMap == null) {
                System.err.println("ERREUR: Request Map est NULL");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .header("X-Error", "Request body is null")
                        .body(null);
            }
            
            Object salleIdObj = requestMap.get("salleId");
            if (salleIdObj == null) {
                System.err.println("ERREUR: salleId est NULL dans le Map");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .header("X-Error", "salleId is required")
                        .body(null);
            }
            
            Long salleId;
            try {
                salleId = Long.valueOf(salleIdObj.toString());
            } catch (NumberFormatException e) {
                System.err.println("ERREUR: salleId n'est pas un nombre valide: " + salleIdObj);
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .header("X-Error", "salleId must be a valid number")
                        .body(null);
            }
            
            System.out.println("Salle ID extrait: " + salleId);
            
            // Vérifier si la classe existe
            Optional<Classe> classe = classeService.getClasseById(classeId);
            if (classe.isEmpty()) {
                System.err.println("ERREUR: Classe non trouvée avec l'ID: " + classeId);
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .header("X-Error", "Classe non trouvée avec l'ID: " + classeId)
                        .body(null);
            }
            
            // Vérifier si la salle existe
            Optional<Salle> salle = salleService.getSalleById(salleId);
            if (salle.isEmpty()) {
                System.err.println("ERREUR: Salle non trouvée avec l'ID: " + salleId);
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .header("X-Error", "Salle non trouvée avec l'ID: " + salleId)
                        .body(null);
            }
            
            // Vérifier s'il y a des affectations pour cette classe
            List<Affectation> affectations = affectationService.getAffectationsByClasse(classeId);
            System.out.println("Affectations trouvées pour la classe " + classeId + ": " + affectations.size());
            
            if (affectations.isEmpty()) {
                System.err.println("ERREUR: Aucune affectation trouvée pour la classe: " + classeId);
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .header("X-Error", "Aucune affectation trouvée pour la classe: " + classeId)
                        .body(null);
            }
            
            List<Affectation> updated = affectationService.bulkUpdateSalleByClasse(classeId, salleId);
            System.out.println("Mise à jour réussie: " + updated.size() + " affectations mises à jour");
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            System.err.println("ERREUR dans bulkUpdateAffectationSalleByClasse: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .header("X-Error", e.getMessage())
                    .body(null);
        }
    }

    /**
     * Supprimer une affectation
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAffectation(@PathVariable Long id) {
        try {
            affectationService.deleteAffectation(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Approuver une affectation
     */
    @PutMapping("/{id}/approve")
    public ResponseEntity<?> approveAffectation(@PathVariable Long id, @RequestBody(required = false) ApproveAffectationRequest request) {
        try {
            Long assignedSalleId = request != null ? request.getAssignedSalleId() : null;
            Affectation approvedAffectation = (assignedSalleId != null)
                    ? affectationService.approveAffectation(id, assignedSalleId)
                    : affectationService.approveAffectation(id);
            return ResponseEntity.ok(approvedAffectation);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Rejeter une affectation
     */
    @PutMapping("/{id}/reject")
    public ResponseEntity<?> rejectAffectation(@PathVariable Long id, @RequestBody(required = false) RefuseAffectationRequest request) {
        try {
            Affectation rejectedAffectation = affectationService.rejectAffectation(id);
            return ResponseEntity.ok(rejectedAffectation);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/{id}/request-changes")
    public ResponseEntity<?> requestChanges(@PathVariable Long id, @RequestBody(required = false) RequestChangesAffectationRequest request) {
        try {
            Affectation updated = affectationService.requestChanges(id, request != null ? request.getComments() : null);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<?> cancel(@PathVariable Long id, @RequestBody(required = false) Map<String, Object> request) {
        try {
            String reason = request != null ? String.valueOf(request.getOrDefault("reason", "")) : null;
            Affectation updated = affectationService.cancelAffectation(id, reason);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Test endpoint
     */
    @GetMapping("/test")
    public ResponseEntity<String> test() {
        return ResponseEntity.ok("Affectations API is working!");
    }
    
    /**
     * Test simple pour PATCH
     */
    @PatchMapping("/test-patch")
    public ResponseEntity<String> testPatch(@RequestBody Map<String, Object> request) {
        System.out.println("=== TEST PATCH ===");
        System.out.println("Request reçue: " + request);
        return ResponseEntity.ok("PATCH fonctionne! Données reçues: " + request);
    }
    
    /**
     * Test spécifique pour l'endpoint classe/salle
     */
    @PatchMapping("/test-classe-salle/{classeId}")
    public ResponseEntity<String> testClasseSalle(@PathVariable Long classeId, @RequestBody Map<String, Object> request) {
        System.out.println("=== TEST CLASSE SALLE ===");
        System.out.println("Classe ID: " + classeId);
        System.out.println("Request: " + request);
        System.out.println("SalleId: " + request.get("salleId"));
        return ResponseEntity.ok("Test classe/salle OK! Classe: " + classeId + ", Salle: " + request.get("salleId"));
    }
    
    /**
     * Test de la logique bulkUpdateSalleByClasse
     */
    @PatchMapping("/test-bulk-update/{classeId}")
    public ResponseEntity<String> testBulkUpdate(@PathVariable Long classeId, @RequestBody Map<String, Object> request) {
        try {
            System.out.println("=== TEST BULK UPDATE ===");
            System.out.println("Classe ID: " + classeId);
            System.out.println("Request: " + request);
            
            Object salleIdObj = request.get("salleId");
            Long salleId = Long.valueOf(salleIdObj.toString());
            System.out.println("Salle ID: " + salleId);
            
            // Test de la logique du service
            List<Affectation> affectations = affectationService.getAffectationsByClasse(classeId);
            System.out.println("Affectations trouvées: " + affectations.size());
            
            if (affectations.isEmpty()) {
                return ResponseEntity.ok("Aucune affectation trouvée pour la classe " + classeId);
            }
            
            // Test de la mise à jour
            List<Affectation> updated = affectationService.bulkUpdateSalleByClasse(classeId, salleId);
            System.out.println("Mise à jour réussie: " + updated.size() + " affectations");
            
            return ResponseEntity.ok("Bulk update test OK! " + updated.size() + " affectations mises à jour");
            
        } catch (Exception e) {
            System.err.println("ERREUR dans testBulkUpdate: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Erreur: " + e.getMessage());
        }
    }
    
    /**
     * Générer intelligemment les salles pour toutes les affectations (avec Gemini AI)
     */
    @PostMapping("/generate-smart")
    public ResponseEntity<?> generateSmartRoomAssignments() {
        try {
            System.out.println("🧠 Début de la génération intelligente avec Gemini AI...");
            
            // Appeler le service Gemini pour générer les affectations intelligentes
            List<Affectation> smartAssignments = geminiSmartRoomService.generateSmartRoomAssignments();
            
            System.out.println("✅ Génération intelligente terminée: " + smartAssignments.size() + " affectations générées");
            
            return ResponseEntity.ok(Map.of(
                "message", "Affectations intelligentes générées avec succès",
                "totalAssignments", smartAssignments.size(),
                "assignments", smartAssignments,
                "timestamp", java.time.OffsetDateTime.now().toString()
            ));
            
        } catch (Exception e) {
            System.err.println("❌ Erreur lors de la génération intelligente: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of(
                        "error", "Erreur lors de la génération intelligente",
                        "message", e.getMessage(),
                        "timestamp", java.time.OffsetDateTime.now().toString()
                    ));
        }
    }

    /**
     * Générer intelligemment les salles pour les affectations d'une classe
     */
    @PostMapping("/{classeId}/assign-salles")
    public ResponseEntity<?> assignSallesIntelligemment(@PathVariable Long classeId) {
        try {
            System.out.println("🚀 Début de la génération intelligente des salles pour la classe: " + classeId);
            
            // Vérifier si la classe existe
            Optional<Classe> classe = classeService.getClasseById(classeId);
            if (classe.isEmpty()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .header("X-Error", "Classe non trouvée avec l'ID: " + classeId)
                        .body(Map.of("error", "Classe non trouvée", "classeId", classeId));
            }
            
            // Exécuter l'algorithme de génération intelligente GLOBALE
            List<Affectation> affectationsMisesAJour = affectationService.assignSallesIntelligemment(classeId);
            
            System.out.println("✅ Génération intelligente terminée: " + affectationsMisesAJour.size() + " affectations traitées");
            
            return ResponseEntity.ok(Map.of(
                "message", "Salles assignées avec succès (assignation globale)",
                "classeId", classeId,
                "classeNom", classe.get().getNom(),
                "affectationsMisesAJour", affectationsMisesAJour.size(),
                "affectations", affectationsMisesAJour
            ));
            
        } catch (RuntimeException e) {
            System.err.println("❌ Erreur lors de la génération intelligente: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .header("X-Error", e.getMessage())
                    .body(Map.of("error", e.getMessage(), "classeId", classeId));
        } catch (Exception e) {
            System.err.println("❌ Erreur inattendue: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erreur interne du serveur", "message", e.getMessage()));
        }
    }
    
    /**
     * NOUVEAU: Assignation intelligente globale pour TOUTES les classes
     * Évite vraiment les conflits en traitant toutes les classes ensemble
     */
    @PostMapping("/assign-salles-global")
    public ResponseEntity<?> assignSallesIntelligemmentGlobal() {
        try {
            System.out.println("🌍 Début de l'assignation intelligente GLOBALE pour toutes les classes...");
            
            // Exécuter l'algorithme de génération intelligente globale
            // Utilisation temporaire de la méthode existante avec ID 1 pour déclencher l'assignation globale
            List<Affectation> affectationsMisesAJour = affectationService.assignSallesIntelligemment(1L);
            
            System.out.println("✅ Assignation globale terminée: " + affectationsMisesAJour.size() + " affectations traitées");
            
            // Analyser les résultats
            Map<String, Object> analyse = analyserResultatsAssignation(affectationsMisesAJour);
            
            return ResponseEntity.ok(Map.of(
                "message", "Assignation intelligente globale réussie !",
                "affectationsMisesAJour", affectationsMisesAJour.size(),
                "affectations", affectationsMisesAJour,
                "analyse", analyse,
                "timestamp", java.time.OffsetDateTime.now().toString()
            ));
            
        } catch (RuntimeException e) {
            System.err.println("❌ Erreur lors de l'assignation globale: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .header("X-Error", e.getMessage())
                    .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            System.err.println("❌ Erreur inattendue: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erreur interne du serveur", "message", e.getMessage()));
        }
    }
    
    /**
     * Analyse les résultats de l'assignation pour fournir des statistiques
     */
    private Map<String, Object> analyserResultatsAssignation(List<Affectation> affectations) {
        Map<String, Object> analyse = new HashMap<>();
        
        // Statistiques générales
        analyse.put("totalAffectations", affectations.size());
        
        // Grouper par créneau
        Map<String, List<Affectation>> parCreneau = affectations.stream()
                .collect(Collectors.groupingBy(a -> a.getDate() + "_" + (a.getHoraire() != null ? a.getHoraire().getId() : "null")));
        
        analyse.put("creneauxTraites", parCreneau.size());
        
        // Vérifier les conflits
        int conflits = 0;
        int sallesUtilisees = 0;
        
        for (List<Affectation> affectationsCreneau : parCreneau.values()) {
            Set<Long> sallesDansCreneau = new HashSet<>();
            for (Affectation a : affectationsCreneau) {
                if (a.getSalleId() != null) {
                    if (sallesDansCreneau.contains(a.getSalleId())) {
                        conflits++;
                    } else {
                        sallesDansCreneau.add(a.getSalleId());
                        sallesUtilisees++;
                    }
                }
            }
        }
        
        analyse.put("conflitsDetectes", conflits);
        analyse.put("sallesUtilisees", sallesUtilisees);
        analyse.put("sansConflit", conflits == 0);
        
        return analyse;
    }

    /**
     * Debug endpoint pour vérifier les données
     */
    @GetMapping("/debug/data")
    public ResponseEntity<Map<String, Object>> debugData() {
        Map<String, Object> data = new HashMap<>();
        
        // Compter les classes
        List<Classe> classes = classeService.getAllClasses();
        data.put("classes_count", classes.size());
        data.put("classes", classes.stream().map(c -> Map.of("id", c.getId(), "nom", c.getNom())).toList());
        
        // Compter les salles
        List<Salle> salles = salleService.getAllSalles();
        data.put("salles_count", salles.size());
        data.put("salles", salles.stream().map(s -> Map.of("id", s.getId(), "nom", s.getNom())).toList());
        
        // Compter les affectations
        List<Affectation> affectations = affectationService.getAllAffectations();
        data.put("affectations_count", affectations.size());
        
        // Affectations par classe
        Map<Long, Long> affectationsByClasse = affectations.stream()
            .collect(Collectors.groupingBy(
                a -> a.getClasse().getId(),
                Collectors.counting()
            ));
        data.put("affectations_by_classe", affectationsByClasse);
        
        return ResponseEntity.ok(data);
    }

    /**
     * Helper method to create Affectation from request
     */
    private Affectation createAffectationFromRequest(CreateAffectationRequest request) {
        // Validate required entities exist
        Optional<Classe> classe = classeService.getClasseById(request.getClasseId());
        Optional<Horaire> horaire = horaireService.getHoraireById(request.getHoraireId());

        String type = request.getTypeAffectation();
        boolean matiereRequired = "COURS".equalsIgnoreCase(type);

        Optional<Matiere> matiere = Optional.empty();
        if (matiereRequired) {
            Long mid = request.getMatiereId();
            if (mid == null || mid == 0L) {
                throw new RuntimeException("matiereId obligatoire pour type=COURS");
            }
            matiere = matiereService.getMatiereById(mid);
        } else if (request.getMatiereId() != null && request.getMatiereId() != 0L) {
            // If provided for non-cours, still try to link
            matiere = matiereService.getMatiereById(request.getMatiereId());
        } else {
            // Fallback: auto-créer/associer une matière générique pour satisfaire la contrainte NOT NULL
            // Inclure le type d'activité dans le code pour éviter la réutilisation
            String codeGen = "GEN-" + type + "-" + classe.get().getId();
            matiere = matiereService.getMatiereByCode(codeGen);
            if (matiere.isEmpty()) {
                Matiere m = new Matiere();
                m.setNom(type); // Utiliser le type d'affectation comme nom (REUNION, EXAMEN, etc.)
                m.setCode(codeGen);
                m.setDureeMinutes(60);
                m.setType("TD");
                m.setProfesseur("");
                m.setClasse(classe.get());
                matiere = Optional.of(matiereService.createMatiere(m));
            }
        }

        if (classe.isEmpty() || horaire.isEmpty()) {
            throw new RuntimeException("Classe ou Horaire non trouvé");
        }
        if (matiereRequired && matiere.isEmpty()) {
            throw new RuntimeException("Matiere non trouvée pour type=COURS");
        }

        Affectation affectation = new Affectation();
        affectation.setClasse(classe.get());
        affectation.setHoraire(horaire.get());
        matiere.ifPresent(affectation::setMatiere);

        // Set optional fields
        if (request.getSalleId() != null) {
            Optional<Salle> salle = salleService.getSalleById(request.getSalleId());
            salle.ifPresent(affectation::setSalle);
        }

        if (request.getDate() != null) {
            affectation.setDate(request.getDate());
        }

        if (request.getStatus() != null) {
            affectation.setStatus(request.getStatus());
        }

        if (request.getEstReunion() != null) {
            affectation.setEstReunion(request.getEstReunion());
        }

        if (request.getScoreOptimisation() != null) {
            affectation.setScoreOptimisation(request.getScoreOptimisation());
        }

        if (request.getTypeAffectation() != null) {
            affectation.setTypeAffectation(request.getTypeAffectation());
        }

        if (request.getIdUser() != null) {
            affectation.setIdUser(request.getIdUser());
        }

        return affectation;
    }
}


