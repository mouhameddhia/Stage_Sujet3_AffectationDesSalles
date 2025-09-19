package com.aiservice.controller;

import com.aiservice.dto.CreateMatiereRequest;
import com.aiservice.model.Matiere;
import com.aiservice.model.Classe;
import com.aiservice.service.MatiereService;
import com.aiservice.service.ClasseService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/matieres")
public class MatiereController {

    @Autowired
    private MatiereService matiereService;
    
    @Autowired
    private ClasseService classeService;

    /**
     * Récupérer toutes les matières
     */
    @GetMapping
    public ResponseEntity<List<Matiere>> getAllMatieres() {
        List<Matiere> matieres = matiereService.getAllMatieres();
        return ResponseEntity.ok(matieres);
    }

    /**
     * Récupérer une matière par son ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<Matiere> getMatiereById(@PathVariable Long id) {
        Optional<Matiere> matiere = matiereService.getMatiereById(id);
        return matiere.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Récupérer une matière par son code
     */
    @GetMapping("/code/{code}")
    public ResponseEntity<Matiere> getMatiereByCode(@PathVariable String code) {
        Optional<Matiere> matiere = matiereService.getMatiereByCode(code);
        return matiere.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Récupérer toutes les matières par type
     */
    @GetMapping("/type/{type}")
    public ResponseEntity<List<Matiere>> getMatieresByType(@PathVariable String type) {
        List<Matiere> matieres = matiereService.getMatieresByType(type);
        return ResponseEntity.ok(matieres);
    }

    /**
     * Récupérer toutes les matières par professeur
     */
    @GetMapping("/professeur/{professeur}")
    public ResponseEntity<List<Matiere>> getMatieresByProfesseur(@PathVariable String professeur) {
        List<Matiere> matieres = matiereService.getMatieresByProfesseur(professeur);
        return ResponseEntity.ok(matieres);
    }

    /**
     * Récupérer toutes les matières par capacité
     */
    @GetMapping("/capacite/{capacite}")
    public ResponseEntity<List<Matiere>> getMatieresByCapacite(@PathVariable Integer capacite) {
        List<Matiere> matieres = matiereService.getMatieresByCapacite(capacite);
        return ResponseEntity.ok(matieres);
    }

    /**
     * Récupérer toutes les matières par type de salle requise
     */
    @GetMapping("/type-salle/{typeSalleRequise}")
    public ResponseEntity<List<Matiere>> getMatieresByTypeSalleRequise(@PathVariable String typeSalleRequise) {
        List<Matiere> matieres = matiereService.getMatieresByTypeSalleRequise(typeSalleRequise);
        return ResponseEntity.ok(matieres);
    }

    /**
     * Récupérer toutes les matières par niveau
     */
    @GetMapping("/niveau/{niveau}")
    public ResponseEntity<List<Matiere>> getMatieresByNiveau(@PathVariable String niveau) {
        List<Matiere> matieres = matiereService.getMatieresByNiveau(niveau);
        return ResponseEntity.ok(matieres);
    }

    /**
     * Récupérer toutes les matières par classe
     */
    @GetMapping("/classe/{classeId}")
    public ResponseEntity<List<Matiere>> getMatieresByClasse(@PathVariable Long classeId) {
        List<Matiere> matieres = matiereService.getMatieresByClasse(classeId);
        return ResponseEntity.ok(matieres);
    }

    /**
     * Récupérer toutes les matières par priorité
     */
    @GetMapping("/priorite/{priorite}")
    public ResponseEntity<List<Matiere>> getMatieresByPriorite(@PathVariable Integer priorite) {
        List<Matiere> matieres = matiereService.getMatieresByPriorite(priorite);
        return ResponseEntity.ok(matieres);
    }

    /**
     * Rechercher des matières par nom
     */
    @GetMapping("/search/nom")
    public ResponseEntity<List<Matiere>> searchMatieresByNom(@RequestParam String nom) {
        List<Matiere> matieres = matiereService.searchMatieresByNom(nom);
        return ResponseEntity.ok(matieres);
    }

    /**
     * Rechercher des matières par code
     */
    @GetMapping("/search/code")
    public ResponseEntity<List<Matiere>> searchMatieresByCode(@RequestParam String code) {
        List<Matiere> matieres = matiereService.searchMatieresByCode(code);
        return ResponseEntity.ok(matieres);
    }

    /**
     * Créer une nouvelle matière
     */
    @PostMapping
    public ResponseEntity<Matiere> createMatiere(@RequestBody @Valid CreateMatiereRequest request) {
        try {
            // Créer la matière à partir de la requête
            Matiere matiere = new Matiere();
            matiere.setNom(request.getNom());
            matiere.setCode(request.getCode());
            matiere.setDureeMinutes(request.getDureeMinutes());
            matiere.setType(request.getType());
            matiere.setNiveau(request.getNiveau());
            matiere.setCapacite(request.getCapacite());
            matiere.setProfesseur(request.getProfesseur());
            matiere.setTypeSalleRequise(request.getTypeSalleRequise());
            matiere.setCapaciteMinimale(request.getCapaciteMinimale());
            matiere.setPriorite(request.getPriorite());
            
            // Lier à la classe si spécifiée
            if (request.getClasseId() != null) {
                Optional<Classe> classe = classeService.getClasseById(request.getClasseId());
                if (classe.isPresent()) {
                    matiere.setClasse(classe.get());
                } else {
                    return ResponseEntity.badRequest()
                        .body(null); // Classe non trouvée
                }
            }
            
            Matiere createdMatiere = matiereService.createMatiere(matiere);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdMatiere);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(null);
        }
    }

    /**
     * Mettre à jour une matière existante
     */
    @PutMapping("/{id}")
    public ResponseEntity<Matiere> updateMatiere(@PathVariable Long id, @RequestBody @Valid CreateMatiereRequest request) {
        try {
            // Récupérer la matière existante
            Optional<Matiere> existingMatiere = matiereService.getMatiereById(id);
            if (existingMatiere.isEmpty()) {
                return ResponseEntity.notFound().build();
            }
            
            Matiere matiere = existingMatiere.get();
            matiere.setNom(request.getNom());
            matiere.setCode(request.getCode());
            matiere.setDureeMinutes(request.getDureeMinutes());
            matiere.setType(request.getType());
            matiere.setNiveau(request.getNiveau());
            matiere.setCapacite(request.getCapacite());
            matiere.setProfesseur(request.getProfesseur());
            matiere.setTypeSalleRequise(request.getTypeSalleRequise());
            matiere.setCapaciteMinimale(request.getCapaciteMinimale());
            matiere.setPriorite(request.getPriorite());
            
            // Lier à la classe si spécifiée
            if (request.getClasseId() != null) {
                Optional<Classe> classe = classeService.getClasseById(request.getClasseId());
                if (classe.isPresent()) {
                    matiere.setClasse(classe.get());
                } else {
                    return ResponseEntity.badRequest()
                        .body(null); // Classe non trouvée
                }
            } else {
                matiere.setClasse(null); // Délier de la classe
            }
            
            Matiere updatedMatiere = matiereService.updateMatiere(id, matiere);
            return ResponseEntity.ok(updatedMatiere);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Supprimer une matière
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMatiere(@PathVariable Long id) {
        try {
            matiereService.deleteMatiere(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Vérifier si une matière existe par son code
     */
    @GetMapping("/exists/{code}")
    public ResponseEntity<Boolean> existsByCode(@PathVariable String code) {
        boolean exists = matiereService.existsByCode(code);
        return ResponseEntity.ok(exists);
    }

    /**
     * Test endpoint
     */
    @GetMapping("/test")
    public ResponseEntity<String> test() {
        return ResponseEntity.ok("Matieres API is working!");
    }
}
