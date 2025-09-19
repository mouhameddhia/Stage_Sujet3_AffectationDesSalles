package com.aiservice.service;

import com.aiservice.model.Affectation;
import com.aiservice.model.Classe;
import com.aiservice.model.Salle;
import com.aiservice.model.Horaire;
import com.aiservice.model.Matiere;
import com.aiservice.repository.AffectationRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class GeminiSmartRoomService {

    @Value("${gemini.api.key}")
    private String geminiApiKey;

    @Value("${gemini.api.base-url}")
    private String geminiApiUrl;

    @Value("${gemini.api.timeout}")
    private int timeout;

    @Autowired
    private AffectationService affectationService;

    @Autowired
    private SalleService salleService;

    @Autowired
    private ClasseService classeService;

    @Autowired
    private HoraireService horaireService;

    @Autowired
    private MatiereService matiereService;

    @Autowired
    private AffectationRepository affectationRepository;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    /**
     * Génère des affectations intelligentes en respectant les contraintes
     */
    public List<Affectation> generateSmartRoomAssignments() {
        System.out.println("🧠 ===== GÉNÉRATION INTELLIGENTE AVEC GEMINI =====");
        
        try {
            // 1. Récupérer toutes les données nécessaires
            List<Affectation> allAffectations = affectationService.getAllAffectations();
            List<Salle> allSalles = salleService.getAllSalles();
            List<Classe> allClasses = classeService.getAllClasses();
            List<Horaire> allHoraires = horaireService.getAllHoraires();
            List<Matiere> allMatieres = matiereService.getAllMatieres();

            System.out.println("📊 Données récupérées:");
            System.out.println("   - Affectations: " + allAffectations.size());
            System.out.println("   - Salles: " + allSalles.size());
            System.out.println("   - Classes: " + allClasses.size());
            System.out.println("   - Horaires: " + allHoraires.size());
            System.out.println("   - Matières: " + allMatieres.size());

            // 2. Essayer d'appeler Gemini API avec gestion d'erreur robuste
            try {
                String prompt = buildGeminiPrompt(allAffectations, allSalles, allClasses, allHoraires, allMatieres);
                String geminiResponse = callGeminiAPI(prompt);
                
                // 3. Parser la réponse et générer les affectations
                List<Affectation> smartAssignments = parseGeminiResponse(geminiResponse, allAffectations, allSalles);
                
                // 4. Sauvegarder les affectations optimisées
                System.out.println("💾 Sauvegarde des affectations optimisées dans la base de données...");
                List<Affectation> savedAssignments = saveOptimizedAssignments(smartAssignments);
                
                System.out.println("✅ Génération intelligente avec Gemini terminée: " + savedAssignments.size() + " affectations générées");
                return savedAssignments;
                
            } catch (Exception geminiError) {
                System.err.println("❌ Erreur Gemini API: " + geminiError.getMessage());
                
                // Vérifier si c'est une erreur 503 (service surchargé)
                if (geminiError.getMessage().contains("503") || geminiError.getMessage().contains("overloaded")) {
                    System.out.println("⚠️ Gemini API surchargé (503), utilisation de l'algorithme de fallback intelligent");
                } else {
                    System.out.println("⚠️ Erreur Gemini API, utilisation de l'algorithme de fallback intelligent");
                }
                
                // Utiliser l'algorithme de fallback intelligent
                return generateIntelligentFallbackAssignments(allAffectations, allSalles, allClasses, allHoraires, allMatieres);
            }

        } catch (Exception e) {
            System.err.println("❌ Erreur lors de la génération intelligente: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Erreur lors de la génération intelligente: " + e.getMessage());
        }
    }

    /**
     * Algorithme de fallback intelligent quand Gemini n'est pas disponible
     */
    private List<Affectation> generateIntelligentFallbackAssignments(
            List<Affectation> allAffectations, 
            List<Salle> allSalles, 
            List<Classe> allClasses, 
            List<Horaire> allHoraires, 
            List<Matiere> allMatieres) {
        
        System.out.println("🔄 ===== ALGORITHME DE FALLBACK INTELLIGENT =====");
        
        try {
            // 1. Filtrer les affectations sans salles
            List<Affectation> affectationsSansSalle = allAffectations.stream()
                .filter(aff -> aff.getSalle() == null && aff.getSalleId() == null)
                .collect(Collectors.toList());
            
            System.out.println("📋 Affectations sans salle: " + affectationsSansSalle.size());
            
            if (affectationsSansSalle.isEmpty()) {
                System.out.println("✅ Toutes les affectations ont déjà une salle assignée");
                return allAffectations;
            }
            
            // 2. Créer une matrice de disponibilité des salles par créneau
            Map<String, List<Salle>> disponibiliteParCreneau = new HashMap<>();
            
            // 3. Pour chaque affectation sans salle, trouver la meilleure salle disponible
            List<Affectation> affectationsMisesAJour = new ArrayList<>();
            
            for (Affectation affectation : affectationsSansSalle) {
                Salle meilleureSalle = trouverMeilleureSallePourAffectation(affectation, allSalles, allAffectations);
                
                if (meilleureSalle != null) {
                    affectation.setSalle(meilleureSalle);
                    affectation.setSalleId(meilleureSalle.getId());
                    affectation.setStatus("PENDING");
                    affectationsMisesAJour.add(affectation);
                    
                    System.out.println("✅ Affectation " + affectation.getId() + " assignée à la salle " + meilleureSalle.getNom());
                } else {
                    System.out.println("⚠️ Aucune salle disponible pour l'affectation " + affectation.getId());
                }
            }
            
            // 4. Sauvegarder les affectations mises à jour
            System.out.println("💾 Sauvegarde des affectations avec fallback...");
            List<Affectation> savedAssignments = affectationRepository.saveAll(affectationsMisesAJour);
            
            System.out.println("✅ Fallback intelligent terminé: " + savedAssignments.size() + " affectations mises à jour");
            return savedAssignments;
            
        } catch (Exception e) {
            System.err.println("❌ Erreur dans le fallback intelligent: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Erreur dans le fallback intelligent: " + e.getMessage());
        }
    }

    /**
     * Trouve la meilleure salle pour une affectation donnée
     */
    private Salle trouverMeilleureSallePourAffectation(Affectation affectation, List<Salle> salles, List<Affectation> toutesAffectations) {
        // 1. Filtrer les salles disponibles pour ce créneau
        List<Salle> sallesDisponibles = salles.stream()
            .filter(salle -> !aConflitAvecAutresAffectations(affectation, salle, toutesAffectations))
            .collect(Collectors.toList());
        
        if (sallesDisponibles.isEmpty()) {
            return null;
        }
        
        // 2. Calculer la capacité de la classe
        int capaciteClasse = affectation.getClasse() != null ? 
            affectation.getClasse().getNombreEtudiants() : 30;
        
        // 3. Trouver la salle avec la capacité la plus proche (mais supérieure)
        Salle meilleureSalle = null;
        int meilleurScore = Integer.MAX_VALUE;
        
        for (Salle salle : sallesDisponibles) {
            int score = calculerScoreSalle(salle, capaciteClasse);
            if (score < meilleurScore) {
                meilleurScore = score;
                meilleureSalle = salle;
            }
        }
        
        return meilleureSalle;
    }

    /**
     * Vérifie s'il y a un conflit avec d'autres affectations
     */
    private boolean aConflitAvecAutresAffectations(Affectation nouvelleAffectation, Salle salle, List<Affectation> toutesAffectations) {
        if (nouvelleAffectation.getDate() == null || nouvelleAffectation.getHoraire() == null) {
            return false; // Pas de conflit possible sans date/horaire
        }
        
        return toutesAffectations.stream()
            .filter(aff -> aff.getSalle() != null && aff.getSalle().getId().equals(salle.getId()))
            .filter(aff -> aff.getDate() != null && aff.getDate().equals(nouvelleAffectation.getDate()))
            .filter(aff -> aff.getHoraire() != null && aff.getHoraire().getId().equals(nouvelleAffectation.getHoraire().getId()))
            .anyMatch(aff -> !aff.getId().equals(nouvelleAffectation.getId()));
    }

    /**
     * Calcule un score pour une salle basé sur la capacité de la classe
     */
    private int calculerScoreSalle(Salle salle, int capaciteClasse) {
        int capaciteSalle = salle.getCapacite();
        
        // Score basé sur la différence de capacité (plus c'est proche, mieux c'est)
        int differenceCapacite = Math.abs(capaciteSalle - capaciteClasse);
        
        // Bonus pour les salles avec une capacité suffisante
        if (capaciteSalle >= capaciteClasse) {
            return differenceCapacite;
        } else {
            // Pénalité pour les salles trop petites
            return differenceCapacite + 1000;
        }
    }

    /**
     * Construit le prompt pour Gemini
     */
    private String buildGeminiPrompt(List<Affectation> affectations, List<Salle> salles, 
                                   List<Classe> classes, List<Horaire> horaires, List<Matiere> matieres) {
        
        StringBuilder prompt = new StringBuilder();
        prompt.append("Vous êtes un expert en planification d'emploi du temps. ");
        prompt.append("Analysez les données suivantes et générez des affectations de salles optimales.\n\n");
        
        prompt.append("RÈGLES À RESPECTER:\n");
        prompt.append("1. PAS DE CONFLIT HORAIRE: Une salle ne peut pas être attribuée à deux classes différentes en même temps, le même jour et sur la même plage horaire.\n");
        prompt.append("2. COHÉRENCE DES SALLES: Une classe ne doit pas avoir plus de 2-4 salles différentes. Privilégiez la même salle pour toutes les matières d'une classe.\n");
        prompt.append("3. OPTIMISATION: Minimisez les conflits et maximisez la cohérence des salles par classe.\n\n");
        
        // Données des salles
        prompt.append("SALLES DISPONIBLES:\n");
        for (Salle salle : salles) {
            prompt.append(String.format("- ID: %d, Nom: %s, Capacité: %d, Type: %s\n", 
                salle.getId(), salle.getNom(), salle.getCapacite(), salle.getType()));
        }
        
        // Données des classes
        prompt.append("\nCLASSES:\n");
        for (Classe classe : classes) {
            prompt.append(String.format("- ID: %d, Nom: %s\n", classe.getId(), classe.getNom()));
        }
        
        // Données des horaires
        prompt.append("\nHORAIRES:\n");
        for (Horaire horaire : horaires) {
            prompt.append(String.format("- ID: %d, Jour: %s, Début: %s, Fin: %s\n", 
                horaire.getId(), horaire.getJourSemaine(), 
                horaire.getHeureDebut(), horaire.getHeureFin()));
        }
        
        // Données des matières
        prompt.append("\nMATIÈRES:\n");
        for (Matiere matiere : matieres) {
            prompt.append(String.format("- ID: %d, Nom: %s\n", matiere.getId(), matiere.getNom()));
        }
        
        // Affectations actuelles
        prompt.append("\nAFFECTATIONS ACTUELLES:\n");
        for (Affectation affectation : affectations) {
            String salleInfo = affectation.getSalle() != null ? 
                affectation.getSalle().getNom() + " (ID: " + affectation.getSalleId() + ")" : "Aucune salle";
            
            prompt.append(String.format("- ID: %d, Classe: %s, Matière: %s, Horaire: %s %s-%s, Salle: %s\n",
                affectation.getId(),
                affectation.getClasse() != null ? affectation.getClasse().getNom() : "N/A",
                affectation.getMatiere() != null ? affectation.getMatiere().getNom() : "N/A",
                affectation.getHoraire() != null ? affectation.getHoraire().getJourSemaine() : "N/A",
                affectation.getHoraire() != null ? affectation.getHoraire().getHeureDebut() : "N/A",
                affectation.getHoraire() != null ? affectation.getHoraire().getHeureFin() : "N/A",
                salleInfo));
        }
        
        prompt.append("\nTÂCHE:\n");
        prompt.append("Générez une liste d'affectations optimisées en respectant les règles. ");
        prompt.append("Pour chaque affectation, indiquez l'ID de la salle à assigner. ");
        prompt.append("Si une affectation ne peut pas être assignée à cause d'un conflit, indiquez 'CONFLIT'.\n\n");
        
        prompt.append("FORMAT DE RÉPONSE ATTENDU (JSON):\n");
        prompt.append("{\n");
        prompt.append("  \"assignments\": [\n");
        prompt.append("    {\n");
        prompt.append("      \"affectationId\": 1,\n");
        prompt.append("      \"salleId\": 4,\n");
        prompt.append("      \"reason\": \"Salle A01 assignée - Cohérence avec la classe\"\n");
        prompt.append("    },\n");
        prompt.append("    {\n");
        prompt.append("      \"affectationId\": 2,\n");
        prompt.append("      \"salleId\": null,\n");
        prompt.append("      \"reason\": \"CONFLIT - Salle déjà occupée à ce créneau\"\n");
        prompt.append("    }\n");
        prompt.append("  ],\n");
        prompt.append("  \"summary\": {\n");
        prompt.append("    \"totalAssignments\": 15,\n");
        prompt.append("    \"conflicts\": 2,\n");
        prompt.append("    \"coherenceScore\": 0.87\n");
        prompt.append("  }\n");
        prompt.append("}\n");
        
        return prompt.toString();
    }

    /**
     * Appelle l'API Gemini
     */
    private String callGeminiAPI(String prompt) throws Exception {
        System.out.println("🤖 Appel de l'API Gemini...");
        
        Map<String, Object> requestBody = new HashMap<>();
        Map<String, Object> content = new HashMap<>();
        Map<String, Object> part = new HashMap<>();
        
        part.put("text", prompt);
        content.put("parts", Arrays.asList(part));
        requestBody.put("contents", Arrays.asList(content));
        
        // Configuration de la génération
        Map<String, Object> generationConfig = new HashMap<>();
        generationConfig.put("temperature", 0.7);
        generationConfig.put("topK", 40);
        generationConfig.put("topP", 0.95);
        generationConfig.put("maxOutputTokens", 8192);
        requestBody.put("generationConfig", generationConfig);
        
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("x-goog-api-key", geminiApiKey);
        
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
        
        String url = geminiApiUrl + "?key=" + geminiApiKey;
        
        System.out.println("📡 URL Gemini: " + url);
        System.out.println("📝 Prompt envoyé (longueur: " + prompt.length() + " caractères)");
        
        ResponseEntity<String> response = restTemplate.exchange(
            url, HttpMethod.POST, entity, String.class);
        
        if (response.getStatusCode() == HttpStatus.OK) {
            System.out.println("✅ Réponse Gemini reçue");
            return response.getBody();
        } else {
            throw new RuntimeException("Erreur API Gemini: " + response.getStatusCode());
        }
    }

    /**
     * Parse la réponse de Gemini et génère les affectations
     */
    private List<Affectation> parseGeminiResponse(String geminiResponse, List<Affectation> originalAffectations, 
                                                List<Salle> salles) throws Exception {
        System.out.println("🔍 Parsing de la réponse Gemini...");
        System.out.println("📄 Réponse complète Gemini: " + geminiResponse);
        
        // Extraire le JSON de la réponse Gemini
        String jsonResponse = extractJsonFromResponse(geminiResponse);
        System.out.println("📄 JSON extrait: " + jsonResponse);
        
        // Si pas de JSON valide, utiliser l'algorithme de fallback
        if (jsonResponse == null || jsonResponse.trim().isEmpty()) {
            System.out.println("⚠️ Pas de JSON valide trouvé, utilisation de l'algorithme de fallback");
            return generateFallbackAssignments(originalAffectations, salles);
        }
        
        List<Map<String, Object>> assignments;
        
        try {
            // Parser le JSON
            Map<String, Object> responseMap = objectMapper.readValue(jsonResponse, Map.class);
            assignments = (List<Map<String, Object>>) responseMap.get("assignments");
            
            if (assignments == null) {
                System.out.println("⚠️ Pas d'assignments dans le JSON, utilisation de l'algorithme de fallback");
                return generateFallbackAssignments(originalAffectations, salles);
            }
        } catch (Exception e) {
            System.out.println("⚠️ Erreur de parsing JSON: " + e.getMessage() + ", utilisation de l'algorithme de fallback");
            return generateFallbackAssignments(originalAffectations, salles);
        }
        
        // Créer un map des salles pour un accès rapide
        Map<Long, Salle> salleMap = salles.stream()
            .collect(Collectors.toMap(Salle::getId, salle -> salle));
        
        // Créer un map des affectations originales
        Map<Long, Affectation> affectationMap = originalAffectations.stream()
            .collect(Collectors.toMap(Affectation::getId, affectation -> affectation));
        
        List<Affectation> updatedAffectations = new ArrayList<>();
        
        System.out.println("🔄 Traitement des " + assignments.size() + " assignations...");
        
        for (Map<String, Object> assignment : assignments) {
            Long affectationId = Long.valueOf(assignment.get("affectationId").toString());
            Object salleIdObj = assignment.get("salleId");
            String reason = assignment.get("reason").toString();
            
            Affectation affectation = affectationMap.get(affectationId);
            if (affectation == null) {
                System.err.println("⚠️ Affectation non trouvée: " + affectationId);
                continue;
            }
            
            if (salleIdObj != null && !"null".equals(salleIdObj.toString())) {
                Long salleId = Long.valueOf(salleIdObj.toString());
                Salle salle = salleMap.get(salleId);
                
                if (salle != null) {
                    // Créer une copie de l'affectation avec la nouvelle salle
                    Affectation updatedAffectation = new Affectation();
                    updatedAffectation.setId(affectation.getId());
                    updatedAffectation.setClasse(affectation.getClasse());
                    updatedAffectation.setMatiere(affectation.getMatiere());
                    updatedAffectation.setHoraire(affectation.getHoraire());
                    updatedAffectation.setSalle(salle);
                    updatedAffectation.setSalleId(salleId);
                    updatedAffectation.setDate(affectation.getDate());
                    updatedAffectation.setStatus(affectation.getStatus());
                    updatedAffectation.setEstReunion(affectation.getEstReunion());
                    updatedAffectation.setTypeAffectation(affectation.getTypeAffectation());
                    
                    updatedAffectations.add(updatedAffectation);
                    
                    System.out.println("✅ Affectation " + affectationId + " -> Salle " + salle.getNom() + " (" + reason + ")");
                } else {
                    System.err.println("❌ Salle non trouvée: " + salleId);
                }
            } else {
                System.out.println("⚠️ Affectation " + affectationId + " non assignée: " + reason);
            }
        }
        
        return updatedAffectations;
    }

    /**
     * Extrait le JSON de la réponse Gemini
     */
    private String extractJsonFromResponse(String response) {
        // Chercher le JSON dans la réponse
        int startIndex = response.indexOf("{");
        int endIndex = response.lastIndexOf("}") + 1;
        
        if (startIndex != -1 && endIndex > startIndex) {
            return response.substring(startIndex, endIndex);
        }
        
        throw new RuntimeException("Impossible d'extraire le JSON de la réponse Gemini");
    }
    
    /**
     * Algorithme de fallback pour l'assignation des salles
     */
    private List<Affectation> generateFallbackAssignments(List<Affectation> originalAffectations, List<Salle> salles) {
        System.out.println("🔄 Utilisation de l'algorithme de fallback...");
        
        // Filtrer les affectations sans salle
        List<Affectation> affectationsSansSalle = originalAffectations.stream()
            .filter(affectation -> affectation.getSalle() == null)
            .collect(Collectors.toList());
        
        if (affectationsSansSalle.isEmpty()) {
            System.out.println("✅ Toutes les affectations ont déjà une salle assignée");
            return originalAffectations;
        }
        
        // Trier les salles par capacité (plus grande en premier)
        List<Salle> sallesTriees = salles.stream()
            .sorted((s1, s2) -> Integer.compare(s2.getCapacite(), s1.getCapacite()))
            .collect(Collectors.toList());
        
        // Grouper les affectations par classe pour maximiser la cohérence
        Map<Long, List<Affectation>> affectationsParClasse = affectationsSansSalle.stream()
            .collect(Collectors.groupingBy(affectation -> affectation.getClasse().getId()));
        
        List<Affectation> updatedAffectations = new ArrayList<>();
        int salleIndex = 0;
        
        for (Map.Entry<Long, List<Affectation>> entry : affectationsParClasse.entrySet()) {
            Long classeId = entry.getKey();
            List<Affectation> affectationsClasse = entry.getValue();
            
            System.out.println("📚 Traitement de la classe " + classeId + " (" + affectationsClasse.size() + " affectations)");
            
            // Assigner la même salle à toutes les affectations de la classe (cohérence maximale)
            Salle salleChoisie = sallesTriees.get(salleIndex % sallesTriees.size());
            
            for (Affectation affectation : affectationsClasse) {
                affectation.setSalle(salleChoisie);
                affectation.setSalleId(salleChoisie.getId());
                updatedAffectations.add(affectation);
                
                System.out.println("   ✅ " + affectation.getClasse().getNom() + " -> " + salleChoisie.getNom() + 
                                 " (" + affectation.getHoraire().getJourSemaine() + " " + 
                                 affectation.getHoraire().getHeureDebut() + "-" + affectation.getHoraire().getHeureFin() + ")");
            }
            
            // Passer à la salle suivante pour la prochaine classe
            salleIndex++;
        }
        
        // Ajouter les affectations qui avaient déjà une salle
        List<Affectation> affectationsAvecSalle = originalAffectations.stream()
            .filter(affectation -> affectation.getSalle() != null)
            .collect(Collectors.toList());
        
        updatedAffectations.addAll(affectationsAvecSalle);
        
        System.out.println("✅ Algorithme de fallback terminé: " + updatedAffectations.size() + " affectations traitées");
        return updatedAffectations;
    }
    
    /**
     * Sauvegarde les affectations optimisées dans la base de données
     */
    private List<Affectation> saveOptimizedAssignments(List<Affectation> optimizedAssignments) {
        System.out.println("💾 Sauvegarde de " + optimizedAssignments.size() + " affectations optimisées...");
        
        List<Affectation> savedAssignments = new ArrayList<>();
        int savedCount = 0;
        int skippedCount = 0;
        
        for (Affectation optimizedAffectation : optimizedAssignments) {
            try {
                // Vérifier si l'affectation a une salle assignée
                if (optimizedAffectation.getSalle() != null && optimizedAffectation.getSalleId() != null) {
                    // Récupérer l'affectation existante dans la base de données
                    Optional<Affectation> existingOpt = affectationRepository.findById(optimizedAffectation.getId());
                    
                    if (existingOpt.isPresent()) {
                        Affectation existing = existingOpt.get();
                        
                        // Mettre à jour les informations de salle
                        existing.setSalle(optimizedAffectation.getSalle());
                        existing.setSalleId(optimizedAffectation.getSalleId());
                        
                        // Sauvegarder dans la base de données
                        Affectation saved = affectationRepository.save(existing);
                        savedAssignments.add(saved);
                        savedCount++;
                        
                        System.out.println("   ✅ Affectation " + saved.getId() + " mise à jour avec salle " + 
                                         saved.getSalle().getNom() + " (ID: " + saved.getSalleId() + ")");
                    } else {
                        System.out.println("   ⚠️ Affectation " + optimizedAffectation.getId() + " non trouvée dans la base");
                        skippedCount++;
                    }
                } else {
                    System.out.println("   ⚠️ Affectation " + optimizedAffectation.getId() + " sans salle assignée, ignorée");
                    skippedCount++;
                }
                
            } catch (Exception e) {
                System.err.println("   ❌ Erreur lors de la sauvegarde de l'affectation " + optimizedAffectation.getId() + ": " + e.getMessage());
                skippedCount++;
            }
        }
        
        System.out.println("💾 Sauvegarde terminée:");
        System.out.println("   ✅ " + savedCount + " affectations sauvegardées");
        System.out.println("   ⚠️ " + skippedCount + " affectations ignorées");
        
        return savedAssignments;
    }
}
