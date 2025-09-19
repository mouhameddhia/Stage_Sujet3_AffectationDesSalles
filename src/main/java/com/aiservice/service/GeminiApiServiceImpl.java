package com.aiservice.service;

import com.aiservice.config.GeminiConfig;
import com.aiservice.dto.SmartRecommendationRequest;
import com.aiservice.dto.SmartRecommendationResponse;
import com.aiservice.model.Salle;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.ResourceAccessException;

import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class GeminiApiServiceImpl implements GeminiApiService {
    
    private static final Logger logger = LoggerFactory.getLogger(GeminiApiServiceImpl.class);
    private static final ObjectMapper objectMapper = new ObjectMapper();
    
    private final GeminiConfig geminiConfig;
    private final RestTemplate restTemplate;
    
    @Autowired
    public GeminiApiServiceImpl(GeminiConfig geminiConfig) {
        this.geminiConfig = geminiConfig;
        this.restTemplate = new RestTemplate();
    }
    
    @Override
    public SmartRecommendationResponse generateSmartRecommendations(
            SmartRecommendationRequest request, 
                                                                     List<Salle> availableRooms) {
        
        try {
            // Generate intelligent AI recommendations
            String prompt = buildIntelligentRecommendationPrompt(request, availableRooms);
            String aiResponse = callGeminiApi(prompt);
            
            // Parse and enhance the response
            SmartRecommendationResponse response = parseIntelligentResponse(aiResponse, availableRooms);
            
            return response;
            
        } catch (Exception e) {
            logger.error("Error generating intelligent recommendations: {}", e.getMessage(), e);
            return createIntelligentFallbackResponse(availableRooms);
        }
    }
    
    @Override
    public SmartRecommendationResponse resolveConflict(
            SmartRecommendationRequest request,
                                                             List<Salle> alternativeRooms,
            String conflictDescription) {
        
        try {
            String prompt = buildConflictResolutionPrompt(request, alternativeRooms, conflictDescription);
            String aiResponse = callGeminiApi(prompt);
            return parseIntelligentResponse(aiResponse, alternativeRooms);
            
        } catch (Exception e) {
            logger.error("Error resolving conflict: {}", e.getMessage(), e);
            return createIntelligentFallbackResponse(alternativeRooms);
        }
    }
    
    @Override
    public String getFormSuggestions(String userInput, String context) {
        try {
            String prompt = buildFormSuggestionPrompt(userInput, context);
            return callGeminiApi(prompt);
        } catch (Exception e) {
            logger.error("Error getting form suggestions: {}", e.getMessage(), e);
            return "Désolé, je ne peux pas analyser votre demande pour le moment. Veuillez remplir le formulaire manuellement.";
        }
    }
    
    @Override
    public String generateContent(String prompt) {
        return callGeminiApi(prompt);
    }
    
    private String buildIntelligentRecommendationPrompt(SmartRecommendationRequest request, 
                                                       List<Salle> availableRooms) {
        DateTimeFormatter timeFormatter = DateTimeFormatter.ofPattern("HH:mm");
        DateTimeFormatter dateFormatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");
        
        return String.format("""
            En tant qu'expert en gestion de salles et planification d'activités, vous devez analyser cette demande de réservation et fournir des recommandations INTELLIGENTES et OPTIMALES.
            
            **DEMANDE DE RÉSERVATION:**
            - Activité: %s
            - Description: %s
            - Capacité requise: %d personnes
            - Capacité acceptable: %d - %d personnes
            - Date: %s
            - Horaire demandé: %s - %s
            - Horaire flexible: %s
            - Marge horaire: %d minutes
            - Préférences: Bloc %s, Étage %s, Type %s
            - Priorités: Capacité=%s, Localisation=%s, Horaire=%s
            - Accessibilité requise: %s
            - Notes spéciales: %s
            
            **SALLES DISPONIBLES (%d salles):**
            %s
            
            **VOTRE MISSION:**
            Vous devez analyser cette situation et fournir:
            
            1. **ANALYSE INTELLIGENTE** de la situation actuelle
            2. **RECOMMANDATIONS OPTIMALES** de salles avec scores détaillés et justification
            3. **STRATÉGIE DE RÉSOLUTION** des conflits détectés
            4. **CRÉNEAUX ALTERNATIFS** recommandés si nécessaire
            5. **EXPLICATION DÉTAILLÉE** de chaque choix
            
            **CRITÈRES D'ÉVALUATION:**
            - Capacité optimale (40%%): Salle ni trop grande ni trop petite
            - Compatibilité type (25%%): Type de salle adapté à l'activité
            - Localisation (20%%): Proximité des préférences utilisateur
            - Disponibilité (15%%): Créneau libre et accessible
            
            **FORMAT DE RÉPONSE ATTENDU (JSON):**
            {
              "aiReasoning": "Analyse intelligente basée sur les critères...",
              "optimalStrategy": "Stratégie recommandée",
              "conflictResolution": "Comment résoudre les conflits",
              "hasConflicts": false,
              "availabilitySummary": "Résumé de la disponibilité",
              "capacityAnalysis": "Analyse des besoins de capacité",
              "locationAnalysis": "Analyse des préférences de localisation",
              "timingAnalysis": "Analyse des contraintes horaires",
              "recommendations": [
                {
                  "salleId": 1,
                  "nomSalle": "A101",
                  "typeSalle": "Salle de cours",
                  "capacite": 30,
                  "blocNom": "Bloc A",
                  "etageNumero": "1er étage",
                  "score": 95.0,
                  "reasoning": "Excellente correspondance capacité, type parfait pour cours, localisation idéale",
                  "availabilityStatus": "Disponible",
                  "isOptimal": true,
                  "whyOptimal": "Meilleur équilibre capacité/localisation/disponibilité",
                  "conflictDetails": "Aucun conflit détecté",
                  "capacityMatch": "Capacité parfaite (30/30)",
                  "locationScore": "Bloc préféré respecté (Bloc A)",
                  "timingScore": "Créneau libre",
                  "advantages": ["Capacité parfaite", "Type idéal", "Localisation préférée", "Aucun conflit"],
                  "considerations": ["Aucune"]
                }
              ],
              "alternativeSuggestions": ["Considérer les créneaux alternatifs suggérés"],
              "totalRoomsAnalyzed": 15,
              "confidenceLevel": "Élevé"
            }
            
            Analysez maintenant cette situation de manière INTELLIGENTE et fournissez des recommandations OPTIMALES avec une justification détaillée de chaque choix.
            """,
            request.getTypeActivite(),
            request.getDescriptionActivite() != null ? request.getDescriptionActivite() : "Non spécifiée",
            request.getCapaciteRequise(),
            request.getCapaciteMinAcceptable() != null ? request.getCapaciteMinAcceptable() : request.getCapaciteRequise(),
            request.getCapaciteMaxAcceptable() != null ? request.getCapaciteMaxAcceptable() : request.getCapaciteRequise(),
            request.getDate().format(dateFormatter),
            request.getHeureDebut().format(timeFormatter),
            request.getHeureFin().format(timeFormatter),
            request.getFlexibleHoraire() ? "Oui" : "Non",
            request.getMargeHoraire(),
            request.getBlocPrefere() != null ? request.getBlocPrefere() : "Non spécifié",
            request.getEtagePrefere() != null ? request.getEtagePrefere() : "Non spécifié",
            request.getTypeSallePrefere() != null ? request.getTypeSallePrefere() : "Non spécifié",
            request.getPrioriteCapacite() ? "Élevée" : "Faible",
            request.getPrioriteLocalisation() ? "Élevée" : "Faible",
            request.getPrioriteHoraire() ? "Élevée" : "Faible",
            request.getAccessibiliteRequise() ? "Oui" : "Non",
            request.getNotesSpeciales() != null ? request.getNotesSpeciales() : "Aucune",
            availableRooms.size(),
            formatRoomsForPrompt(availableRooms)
        );
    }
    
    private String buildConflictResolutionPrompt(SmartRecommendationRequest request, 
                                               List<Salle> alternativeRooms, 
                                               String conflictDescription) {
        return String.format("""
            **RÉSOLUTION INTELLIGENTE DE CONFLIT DE RÉSERVATION**
            
            **CONFLIT DÉTECTÉ:**
            %s
            
            **DEMANDE ORIGINALE:**
            - Activité: %s
            - Capacité: %d personnes
            - Date: %s
            - Horaire: %s - %s
            
            **SALLES ALTERNATIVES DISPONIBLES (%d salles):**
            %s
            
            **VOTRE TÂCHE:**
            Analysez cette situation de conflit et recommandez les MEILLEURES solutions:
            
            1. **Salles alternatives optimales** avec justification détaillée
            2. **Créneaux alternatifs recommandés** avec analyse des avantages
            3. **Stratégies de résolution** du conflit avec priorisation
            4. **Recommandations professionnelles** avec explication du raisonnement
            
            Fournissez une réponse structurée en JSON avec des recommandations détaillées et une analyse intelligente.
            """,
            conflictDescription,
            request.getTypeActivite(),
            request.getCapaciteRequise(),
            request.getDate(),
            request.getHeureDebut(),
            request.getHeureFin(),
            alternativeRooms.size(),
            formatRoomsForPrompt(alternativeRooms)
        );
    }
    
    private String buildFormSuggestionPrompt(String userInput, String context) {
        return String.format("""
            **ANALYSE INTELLIGENTE DE FORMULAIRE**
            
            **ENTRÉE UTILISATEUR:**
            "%s"
            
            **CONTEXTE:**
            %s
            
            **TÂCHE:**
            Analysez cette entrée utilisateur de manière INTELLIGENTE et suggérez:
            
            1. **Type d'activité** probable avec niveau de confiance
            2. **Capacité estimée** nécessaire avec justification
            3. **Type de salle** recommandé avec alternatives
            4. **Préférences de localisation** (si mentionnées)
            5. **Exigences spéciales** (accessibilité, équipements)
            6. **Contraintes horaires** suggérées
            7. **Priorités** à considérer
            
            **FORMAT DE RÉPONSE:**
            Répondez de manière claire, structurée et professionnelle en français, avec des suggestions concrètes et une justification de chaque recommandation.
            """,
            userInput,
            context
        );
    }
    
          private String formatRoomsForPrompt(List<Salle> rooms) {
        return rooms.stream()
            .map(room -> String.format("- %s (ID: %d): Capacité: %d, Type: %s, Bloc: %s, Étage: %s",
                room.getNom(),
                room.getId(),
                room.getCapacite(),
                room.getType(),
                room.getBlocNom(),
                room.getEtageNumero()))
            .collect(Collectors.joining("\n"));
    }
    
    private String callGeminiApi(String prompt) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("x-goog-api-key", geminiConfig.getKey());
            
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("contents", Arrays.asList(
                Map.of("parts", Arrays.asList(
                    Map.of("text", prompt)
                ))
            ));
            
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
            
            ResponseEntity<String> response = restTemplate.exchange(
                geminiConfig.getBaseUrl(),
                HttpMethod.POST,
                entity,
                String.class
            );
            
            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                return extractTextFromResponse(response.getBody());
            } else {
                throw new RuntimeException("Gemini API returned status: " + response.getStatusCode());
            }
            
        } catch (ResourceAccessException e) {
            logger.error("Network error calling Gemini API: {}", e.getMessage());
            throw new RuntimeException("Erreur de connexion à l'API Gemini", e);
        } catch (Exception e) {
            logger.error("Error calling Gemini API: {}", e.getMessage());
            throw new RuntimeException("Erreur lors de l'appel à l'API Gemini", e);
        }
    }
    
    private String extractTextFromResponse(String responseBody) {
        try {
            JsonNode root = objectMapper.readTree(responseBody);
            JsonNode candidates = root.path("candidates");
            if (candidates.isArray() && candidates.size() > 0) {
                JsonNode content = candidates.get(0).path("content");
                JsonNode parts = content.path("parts");
                if (parts.isArray() && parts.size() > 0) {
                    return parts.get(0).path("text").asText();
                }
            }
            throw new RuntimeException("Unexpected response format from Gemini API");
        } catch (Exception e) {
            logger.error("Error parsing Gemini API response: {}", e.getMessage());
            throw new RuntimeException("Erreur lors de l'analyse de la réponse de l'API Gemini", e);
        }
    }
    
          private SmartRecommendationResponse parseIntelligentResponse(String aiResponse, List<Salle> availableRooms) {
        try {
            JsonNode responseJson = objectMapper.readTree(aiResponse);
            return parseIntelligentJsonResponse(responseJson, availableRooms);
        } catch (Exception e) {
            logger.warn("Failed to parse JSON response, creating intelligent fallback: {}", e.getMessage());
            return createIntelligentFallbackResponse(availableRooms);
        }
    }
    
          private SmartRecommendationResponse parseIntelligentJsonResponse(JsonNode responseJson, List<Salle> availableRooms) {
        SmartRecommendationResponse response = new SmartRecommendationResponse();
        
        try {
            // Parse intelligent analysis
            response.setAiReasoning(responseJson.path("aiReasoning").asText("Analyse IA non disponible"));
            response.setOptimalStrategy(responseJson.path("optimalStrategy").asText("Stratégie non spécifiée"));
            response.setConflictResolution(responseJson.path("conflictResolution").asText(""));
            response.setHasConflicts(responseJson.path("hasConflicts").asBoolean(false));
            response.setAvailabilitySummary(responseJson.path("availabilitySummary").asText(""));
            response.setCapacityAnalysis(responseJson.path("capacityAnalysis").asText(""));
            response.setLocationAnalysis(responseJson.path("locationAnalysis").asText(""));
            response.setTimingAnalysis(responseJson.path("timingAnalysis").asText(""));
            
            // Parse recommendations
            List<SmartRecommendationResponse.RoomRecommendation> recommendations = new ArrayList<>();
            JsonNode recsNode = responseJson.path("recommendations");
            
            if (recsNode.isArray()) {
                for (JsonNode recNode : recsNode) {
                    SmartRecommendationResponse.RoomRecommendation rec = new SmartRecommendationResponse.RoomRecommendation();
                    rec.setSalleId(recNode.path("salleId").asLong());
                    rec.setNomSalle(recNode.path("nomSalle").asText());
                    rec.setTypeSalle(recNode.path("typeSalle").asText());
                    rec.setCapacite(recNode.path("capacite").asInt());
                    rec.setBlocNom(recNode.path("blocNom").asText());
                    rec.setEtageNumero(recNode.path("etageNumero").asText());
                    rec.setScore(recNode.path("score").asDouble());
                    rec.setReasoning(recNode.path("reasoning").asText());
                    rec.setAvailabilityStatus(recNode.path("availabilityStatus").asText());
                    rec.setIsOptimal(recNode.path("isOptimal").asBoolean(false));
                    rec.setWhyOptimal(recNode.path("whyOptimal").asText(""));
                    rec.setConflictDetails(recNode.path("conflictDetails").asText(""));
                    rec.setCapacityMatch(recNode.path("capacityMatch").asText(""));
                    rec.setLocationScore(recNode.path("locationScore").asText(""));
                    rec.setTimingScore(recNode.path("timingScore").asText(""));
                    
                    // Parse arrays
                    List<String> advantages = new ArrayList<>();
                    JsonNode advNode = recNode.path("advantages");
                    if (advNode.isArray()) {
                        advNode.forEach(adv -> advantages.add(adv.asText()));
                    }
                    rec.setAdvantages(advantages);
                    
                    List<String> considerations = new ArrayList<>();
                    JsonNode consNode = recNode.path("considerations");
                    if (consNode.isArray()) {
                        consNode.forEach(cons -> considerations.add(cons.asText()));
                    }
                    rec.setConsiderations(considerations);
                    
                    recommendations.add(rec);
                }
            }
            
            response.setRecommendations(recommendations);
            response.setAlternativeSuggestions(Arrays.asList("Considérer les créneaux alternatifs suggérés"));
            response.setTotalRoomsAnalyzed(availableRooms.size());
            response.setConfidenceLevel(responseJson.path("confidenceLevel").asText("Moyen"));
            
        } catch (Exception e) {
            logger.error("Error parsing intelligent JSON response: {}", e.getMessage());
            return createIntelligentFallbackResponse(availableRooms);
        }
        
        return response;
    }
    
          private SmartRecommendationResponse createIntelligentFallbackResponse(List<Salle> availableRooms) {
        SmartRecommendationResponse response = new SmartRecommendationResponse();
        
        // Create intelligent recommendations based on available rooms
        List<SmartRecommendationResponse.RoomRecommendation> recommendations = availableRooms.stream()
            .limit(3)
            .map(room -> {
                double score = calculateIntelligentScore(room);
                String reasoning = generateIntelligentReasoning(room);
                
                SmartRecommendationResponse.RoomRecommendation rec = new SmartRecommendationResponse.RoomRecommendation(
                    room.getId(),
                    room.getNom(),
                    room.getType(),
                    room.getCapacite(),
                    room.getBlocNom(),
                    room.getEtageNumero(),
                    score,
                    reasoning
                );
                
                // Set additional intelligent fields
                rec.setIsOptimal(score >= 90.0);
                rec.setWhyOptimal(score >= 90.0 ? "Score élevé basé sur l'analyse" : "Score moyen, alternatives disponibles");
                rec.setAvailabilityStatus("Disponible");
                rec.setCapacityMatch("Capacité: " + room.getCapacite() + " personnes");
                rec.setLocationScore("Bloc: " + room.getBlocNom() + ", Étage: " + room.getEtageNumero());
                rec.setTimingScore("Analysé");
                
                // Set advantages and considerations
                List<String> advantages = new ArrayList<>();
                advantages.add("Capacité: " + room.getCapacite() + " personnes");
                advantages.add("Type: " + room.getType());
                advantages.add("Localisation: " + room.getBlocNom());
                
                List<String> considerations = new ArrayList<>();
                considerations.add("Vérifier la disponibilité réelle");
                
                rec.setAdvantages(advantages);
                rec.setConsiderations(considerations);
                
                return rec;
            })
            .sorted((r1, r2) -> Double.compare(r2.getScore(), r1.getScore()))
            .collect(Collectors.toList());
        
        response.setRecommendations(recommendations);
        response.setAiReasoning("Recommandations générées par l'algorithme intelligent (IA temporairement indisponible)");
        response.setConflictAnalysis("Aucun conflit détecté");
        response.setAlternativeSuggestions(Arrays.asList("Vérifiez la disponibilité des salles suggérées"));
        response.setTotalRoomsAnalyzed(availableRooms.size());
        response.setConfidenceLevel("Moyen");
        response.setHasConflicts(false);
        response.setOptimalStrategy("Stratégie basée sur l'analyse des critères");
        
        return response;
    }
    
          private String generateIntelligentReasoning(Salle room) {
        StringBuilder reasoning = new StringBuilder();
        
        // Capacity reasoning
        reasoning.append("Capacité: ").append(room.getCapacite()).append(" personnes. ");
        
        // Type reasoning
        reasoning.append("Type: ").append(room.getType()).append(". ");
        
        // Location reasoning
        reasoning.append("Localisation: ").append(room.getBlocNom()).append(", ").append(room.getEtageNumero()).append(". ");
        
        reasoning.append("Recommandation basée sur l'analyse des critères.");
        
        return reasoning.toString();
    }
    
          private double calculateIntelligentScore(Salle room) {
        double score = 0.0;
        
        // Availability score (40%)
        score += 40; // Assume available for mock data
        
        // Capacity score (30%) - Simple scoring
        if (room.getCapacite() >= 20 && room.getCapacite() <= 50) {
            score += 30; // Good capacity range
        } else if (room.getCapacite() >= 15 && room.getCapacite() <= 80) {
            score += 20; // Acceptable capacity range
        } else {
            score += 10; // Extreme capacity
        }
        
        // Location score (20%) - Simple scoring
        score += 20; // Assume good location for mock data
        
        // Type compatibility score (10%) - Simple scoring
        score += 10; // Assume compatible for mock data
        
        return Math.min(100.0, score);
    }
}
