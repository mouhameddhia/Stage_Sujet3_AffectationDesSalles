package com.aiservice.controller;

import com.aiservice.model.Classe;
import com.aiservice.model.Matiere;
import com.aiservice.model.Affectation;
import com.aiservice.service.DatabaseDataService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import com.aiservice.model.Salle;
import com.aiservice.repository.ClasseRepository;
import com.aiservice.repository.MatiereRepository;
import com.aiservice.repository.SalleRepository;
import com.aiservice.repository.HoraireRepository;
import com.aiservice.service.DonneesExempleService;
import java.util.HashMap;
import org.springframework.jdbc.core.JdbcTemplate;
import java.util.Optional;

@RestController
@RequestMapping("/api/database")
public class DatabaseController {

    @Autowired
    private DatabaseDataService databaseDataService;

    @Autowired
    private ClasseRepository classeRepository;
    
    @Autowired
    private MatiereRepository matiereRepository;
    
    @Autowired
    private SalleRepository salleRepository;
    
    @Autowired
    private HoraireRepository horaireRepository;
    
    @Autowired
    private DonneesExempleService donneesExempleService;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    // === BASIC CRUD FOR CLASSES ===

    @GetMapping("/classes")
    public ResponseEntity<List<Classe>> getAllClasses() {
        return ResponseEntity.ok(databaseDataService.getAllClasses());
    }

    @GetMapping("/classes/{id}")
    public ResponseEntity<Classe> getClasseById(@PathVariable Long id) {
        Optional<Classe> classe = databaseDataService.getClasseById(id);
        return classe.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/classes")
    public ResponseEntity<Classe> createClasse(@RequestBody Classe classe) {
        return ResponseEntity.ok(databaseDataService.saveClasse(classe));
    }

    @PutMapping("/classes/{id}")
    public ResponseEntity<Classe> updateClasse(@PathVariable Long id, @RequestBody Classe classe) {
        classe.setId(id);
        return ResponseEntity.ok(databaseDataService.saveClasse(classe));
    }

    @DeleteMapping("/classes/{id}")
    public ResponseEntity<Void> deleteClasse(@PathVariable Long id) {
        databaseDataService.deleteClasse(id);
        return ResponseEntity.ok().build();
    }

    // === BASIC CRUD FOR MATIERES ===

    @GetMapping("/matieres")
    public ResponseEntity<List<Matiere>> getAllMatieres() {
        return ResponseEntity.ok(databaseDataService.getAllMatieres());
    }

    @GetMapping("/matieres/{id}")
    public ResponseEntity<Matiere> getMatiereById(@PathVariable Long id) {
        Optional<Matiere> matiere = databaseDataService.getMatiereById(id);
        return matiere.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/matieres")
    public ResponseEntity<Matiere> createMatiere(@RequestBody Matiere matiere) {
        return ResponseEntity.ok(databaseDataService.saveMatiere(matiere));
    }

    @PutMapping("/matieres/{id}")
    public ResponseEntity<Matiere> updateMatiere(@PathVariable Long id, @RequestBody Matiere matiere) {
        matiere.setId(id);
        return ResponseEntity.ok(databaseDataService.saveMatiere(matiere));
    }

    @DeleteMapping("/matieres/{id}")
    public ResponseEntity<Void> deleteMatiere(@PathVariable Long id) {
        databaseDataService.deleteMatiere(id);
        return ResponseEntity.ok().build();
    }

    // === BASIC CRUD FOR AFFECTATIONS ===

    @GetMapping("/affectations")
    public ResponseEntity<List<Affectation>> getAllAffectations() {
        return ResponseEntity.ok(databaseDataService.getAllAffectations());
    }

    @GetMapping("/affectations/{id}")
    public ResponseEntity<Affectation> getAffectationById(@PathVariable Long id) {
        Optional<Affectation> affectation = databaseDataService.getAffectationById(id);
        return affectation.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/affectations")
    public ResponseEntity<Affectation> createAffectation(@RequestBody Affectation affectation) {
        return ResponseEntity.ok(databaseDataService.saveAffectation(affectation));
    }

    @PutMapping("/affectations/{id}")
    public ResponseEntity<Affectation> updateAffectation(@PathVariable Long id, @RequestBody Affectation affectation) {
        affectation.setId(id);
        return ResponseEntity.ok(databaseDataService.saveAffectation(affectation));
    }

    @DeleteMapping("/affectations/{id}")
    public ResponseEntity<Void> deleteAffectation(@PathVariable Long id) {
        databaseDataService.deleteAffectation(id);
        return ResponseEntity.ok().build();
    }

    // === SIMPLE FILTER METHODS ===

    @GetMapping("/classes/niveau/{niveau}")
    public ResponseEntity<List<Classe>> getClassesByNiveau(@PathVariable String niveau) {
        return ResponseEntity.ok(databaseDataService.getClassesByNiveau(niveau));
    }

    @GetMapping("/matieres/professeur/{professeur}")
    public ResponseEntity<List<Matiere>> getMatieresByProfesseur(@PathVariable String professeur) {
        return ResponseEntity.ok(databaseDataService.getMatieresByProfesseur(professeur));
    }

    @GetMapping("/affectations/status/{status}")
    public ResponseEntity<List<Affectation>> getAffectationsByStatus(@PathVariable String status) {
        return ResponseEntity.ok(databaseDataService.getAffectationsByStatus(status));
    }

    @GetMapping("/affectations/classe/{classeId}")
    public ResponseEntity<List<Affectation>> getAffectationsByClasse(@PathVariable Long classeId) {
        return ResponseEntity.ok(databaseDataService.getAffectationsByClasse(classeId));
    }

    @GetMapping("/affectations/matiere/{matiereId}")
    public ResponseEntity<List<Affectation>> getAffectationsByMatiere(@PathVariable Long matiereId) {
        return ResponseEntity.ok(databaseDataService.getAffectationsByMatiere(matiereId));
    }

    // === AFFECTATION STATUS MANAGEMENT ===

    @PutMapping("/affectations/{id}/approve")
    public ResponseEntity<Affectation> approveAffectation(@PathVariable Long id) {
        Affectation affectation = databaseDataService.approveAffectation(id);
        if (affectation != null) {
            return ResponseEntity.ok(affectation);
        }
        return ResponseEntity.notFound().build();
    }

    @PutMapping("/affectations/{id}/reject")
    public ResponseEntity<Affectation> rejectAffectation(@PathVariable Long id) {
        Affectation affectation = databaseDataService.rejectAffectation(id);
        if (affectation != null) {
            return ResponseEntity.ok(affectation);
        }
        return ResponseEntity.notFound().build();
    }

    // === STATISTICS ===

    @GetMapping("/statistiques")
    public ResponseEntity<Object> getStatistiques() {
        List<Classe> classes = databaseDataService.getAllClasses();
        List<Matiere> matieres = databaseDataService.getAllMatieres();
        List<Affectation> affectations = databaseDataService.getAllAffectations();

        return ResponseEntity.ok(Map.of(
            "nombreClasses", classes.size(),
            "nombreMatieres", matieres.size(),
            "nombreAffectations", affectations.size(),
            "classesParNiveau", classes.stream()
                .collect(java.util.stream.Collectors.groupingBy(Classe::getNiveau, java.util.stream.Collectors.counting())),
            "matieresParProfesseur", matieres.stream()
                .collect(java.util.stream.Collectors.groupingBy(Matiere::getProfesseur, java.util.stream.Collectors.counting())),
            "affectationsParStatus", affectations.stream()
                .collect(java.util.stream.Collectors.groupingBy(Affectation::getStatus, java.util.stream.Collectors.counting()))
        ));
    }

    // === DATABASE MANAGEMENT ===

    /**
     * Get database statistics
     */
    @GetMapping("/stats")
    public ResponseEntity<String> getDatabaseStats() {
        try {
            String stats = donneesExempleService.getDatabaseStats();
            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body("Error getting database stats: " + e.getMessage());
        }
    }

    /**
     * Clear all data from database
     */
    @PostMapping("/init")
    public ResponseEntity<String> clearDatabase() {
        try {
            donneesExempleService.clearAllData();
            return ResponseEntity.ok("Database cleared successfully!");
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body("Error clearing database: " + e.getMessage());
        }
    }

    /**
     * Clear all data from database
     */
    @DeleteMapping("/clear")
    public ResponseEntity<String> clearAllData() {
        try {
            classeRepository.deleteAll();
            matiereRepository.deleteAll();
            salleRepository.deleteAll();
            return ResponseEntity.ok("Database cleared successfully!");
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body("Error clearing database: " + e.getMessage());
        }
    }

    /**
     * Get database status
     */
    @GetMapping("/status")
    public ResponseEntity<Object> getDatabaseStatus() {
        long nombreClasses = classeRepository.count();
        long nombreMatieres = matiereRepository.count();
        long nombreSalles = salleRepository.count();
        long nombreHoraires = horaireRepository.count();
        
        return ResponseEntity.ok(Map.of(
            "classes", nombreClasses,
            "matieres", nombreMatieres,
            "salles", nombreSalles,
            "horaires", nombreHoraires,
            "total", nombreClasses + nombreMatieres + nombreSalles + nombreHoraires
        ));
    }

    /**
     * Test endpoint
     */
    @GetMapping("/test")
    public ResponseEntity<String> test() {
        return ResponseEntity.ok("Database API is working!");
    }

    /**
     * Check database status
     */
    @GetMapping("/check")
    public ResponseEntity<Object> checkDatabase() {
        long nombreClasses = classeRepository.count();
        long nombreMatieres = matiereRepository.count();
        long nombreSalles = salleRepository.count();
        
        Map<String, Object> response = new HashMap<>();
        response.put("classes", nombreClasses);
        response.put("matieres", nombreMatieres);
        response.put("salles", nombreSalles);
        response.put("message", nombreClasses == 0 ? "Database is empty - use POST /api/classes to add data" : "Database has data");
        
        return ResponseEntity.ok(response);
    }

    /**
     * Debug endpoint to check database connection and data
     */
    @GetMapping("/debug")
    public ResponseEntity<Object> debugDatabase() {
        try {
            Map<String, Object> debug = new HashMap<>();
            
            // Check repository counts
            long classeCount = classeRepository.count();
            debug.put("classeRepository.count()", classeCount);
            
            // Try to find all classes
            List<Classe> allClasses = classeRepository.findAll();
            debug.put("classeRepository.findAll().size()", allClasses.size());
            debug.put("allClasses", allClasses);
            
            // Check if specific classes exist
            Optional<Classe> l1Info = classeRepository.findById(1L);
            debug.put("classeRepository.findById(1L)", l1Info.isPresent() ? l1Info.get() : "NOT FOUND");
            
            // Raw SQL query to check actual table
            try {
                List<Map<String, Object>> rawData = jdbcTemplate.queryForList("SELECT * FROM classes");
                debug.put("rawSQL_classes", rawData);
                debug.put("rawSQL_count", rawData.size());
            } catch (Exception sqlError) {
                debug.put("rawSQL_error", sqlError.getMessage());
            }
            
            // Check database URL
            debug.put("databaseUrl", "jdbc:postgresql://localhost:5432/ai_microservice");
            debug.put("ddlAuto", "create-drop");
            
            return ResponseEntity.ok(debug);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            error.put("stackTrace", e.getStackTrace());
            return ResponseEntity.internalServerError().body(error);
        }
    }
}
