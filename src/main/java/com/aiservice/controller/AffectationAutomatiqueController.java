package com.aiservice.controller;

import com.aiservice.dto.AffectationAutomatiqueRequest;
import com.aiservice.dto.AffectationAutomatiqueResponse;
import com.aiservice.model.Affectation;
import com.aiservice.service.AffectationOptimisationService;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/affectation-automatique")
public class AffectationAutomatiqueController {

    @Autowired
    private AffectationOptimisationService affectationOptimisationService;



    /**
     * Optimise l'affectation automatique de salles pour une semaine complète
     */
    @PostMapping("/optimiser-semaine")
    public ResponseEntity<AffectationAutomatiqueResponse> optimiserAffectationSemaine(
            @Valid @RequestBody AffectationAutomatiqueRequest request) {
        
        try {
            AffectationAutomatiqueResponse response = affectationOptimisationService.optimiserAffectationSemaine(request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    /**
     * Optimise l'affectation pour une journée spécifique
     */
    @PostMapping("/optimiser-journee")
    public ResponseEntity<List<Affectation>> optimiserAffectationJournee(
            @RequestParam LocalDate date,
            @RequestBody List<Affectation> affectationsExistantes) {
        
        try {
            List<Affectation> affectationsOptimisees = affectationOptimisationService.optimiserAffectationJournee(date, affectationsExistantes);
            return ResponseEntity.ok(affectationsOptimisees);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    /**
     * Calcule le score d'optimisation pour une affectation
     */
    @PostMapping("/calculer-score")
    public ResponseEntity<Double> calculerScoreAffectation(
            @RequestBody Affectation affectation,
            @RequestBody List<Affectation> affectationsExistantes) {
        
        try {
            Double score = affectationOptimisationService.calculerScoreAffectation(affectation, affectationsExistantes);
            return ResponseEntity.ok(score);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    /**
     * Détecte les conflits dans les affectations
     */
    @PostMapping("/detecter-conflits")
    public ResponseEntity<List<String>> detecterConflits(@RequestBody List<Affectation> affectations) {
        try {
            List<String> conflits = affectationOptimisationService.detecterConflits(affectations);
            return ResponseEntity.ok(conflits);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    /**
     * Génère des recommandations d'amélioration
     */
    @PostMapping("/recommandations")
    public ResponseEntity<List<String>> genererRecommandations(
            @RequestBody List<Affectation> affectations,
            @RequestParam Double scoreGlobal) {
        
        try {
            List<String> recommandations = affectationOptimisationService.genererRecommandations(affectations, scoreGlobal);
            return ResponseEntity.ok(recommandations);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    /**
     * Optimise la répartition par bloc
     */
    @PostMapping("/optimiser-repartition-bloc")
    public ResponseEntity<List<Affectation>> optimiserRepartitionParBloc(@RequestBody List<Affectation> affectations) {
        try {
            List<Affectation> affectationsOptimisees = affectationOptimisationService.optimiserRepartitionParBloc(affectations);
            return ResponseEntity.ok(affectationsOptimisees);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    /**
     * Équilibre la charge d'utilisation des salles
     */
    @PostMapping("/equilibrer-charge")
    public ResponseEntity<List<Affectation>> equilibrerChargeSalles(@RequestBody List<Affectation> affectations) {
        try {
            List<Affectation> affectationsEquilibrees = affectationOptimisationService.equilibrerChargeSalles(affectations);
            return ResponseEntity.ok(affectationsEquilibrees);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    /**
     * Endpoint de test - retourne un message d'information
     */
    @GetMapping("/exemple")
    public ResponseEntity<String> getExempleRequest() {
        String message = """
            **Endpoint d'exemple**
            
            Pour tester l'affectation automatique, utilisez :
            
            1. Créez d'abord des classes via POST /api/classes
            2. Créez des matières via POST /api/matieres  
            3. Créez des salles via POST /api/salles
            4. Créez des horaires via POST /api/horaires
            5. Puis utilisez POST /api/affectation-automatique avec vos données
            
            Exemple de classe :
            {
                "nom": "L1 Informatique",
                "niveau": "L1", 
                "nombreEtudiants": 35
            }
            """;
        return ResponseEntity.ok(message);
    }

    /**
     * Test complet avec optimisation automatique
     */
    @PostMapping("/test-complet")
    public ResponseEntity<String> testComplet() {
        try {
            return ResponseEntity.ok("""
                **Test Complet**
                
                Pour tester l'optimisation automatique :
                
                1. Assurez-vous d'avoir des données dans la base
                2. Utilisez POST /api/affectation-automatique
                3. Ou utilisez POST /api/database/affectation-automatique
                
                Vérifiez d'abord les données avec GET /api/database/check
                """);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }

    /**
     * Description du système d'exemple
     */
    @GetMapping("/description")
    public ResponseEntity<String> getDescriptionSysteme() {
        String description = """
            **Système d'Affectation Automatique de Salles**
            
            Ce système optimise l'affectation de salles pour les classes et matières.
            
            **Fonctionnalités :**
            - Création et gestion des classes (nom, niveau, nombre d'étudiants)
            - Gestion des matières avec contraintes
            - Optimisation automatique des affectations
            - Détection de conflits
            - Équilibrage de la charge des salles
            
            **Classes supportées :**
            - L1, L2, L3 Informatique
            - Différents niveaux et capacités
            
            **Matières :**
            - Algorithmes, Bases de Données, Architecture Logicielle
            - Types : CM, TD, TP
            - Contraintes de salles et capacités
            """;
        return ResponseEntity.ok(description);
    }
}
