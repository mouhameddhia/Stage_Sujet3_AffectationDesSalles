package com.aiservice.controller;

import com.aiservice.model.Salle;
import com.aiservice.service.SalleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/salles")
public class SalleController {

    @Autowired
    private SalleService salleService;

    /**
     * Récupérer toutes les salles
     */
    @GetMapping
    public ResponseEntity<List<Salle>> getAllSalles() {
        List<Salle> salles = salleService.getAllSalles();
        return ResponseEntity.ok(salles);
    }

    /**
     * Récupérer une salle par son ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<Salle> getSalleById(@PathVariable Long id) {
        Optional<Salle> salle = salleService.getSalleById(id);
        return salle.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Récupérer une salle par son nom
     */
    @GetMapping("/nom/{nom}")
    public ResponseEntity<Salle> getSalleByNom(@PathVariable String nom) {
        Optional<Salle> salle = salleService.getSalleByNom(nom);
        return salle.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Récupérer toutes les salles par type
     */
    @GetMapping("/type/{type}")
    public ResponseEntity<List<Salle>> getSallesByType(@PathVariable String type) {
        List<Salle> salles = salleService.getSallesByType(type);
        return ResponseEntity.ok(salles);
    }

    /**
     * Récupérer toutes les salles par capacité minimale
     */
    @GetMapping("/capacite/{capaciteMinimale}")
    public ResponseEntity<List<Salle>> getSallesByCapaciteMinimale(@PathVariable Integer capaciteMinimale) {
        List<Salle> salles = salleService.getSallesByCapaciteMinimale(capaciteMinimale);
        return ResponseEntity.ok(salles);
    }

    /**
     * Récupérer toutes les salles par bloc
     */
    @GetMapping("/bloc/{blocNom}")
    public ResponseEntity<List<Salle>> getSallesByBloc(@PathVariable String blocNom) {
        List<Salle> salles = salleService.getSallesByBloc(blocNom);
        return ResponseEntity.ok(salles);
    }

    /**
     * Récupérer toutes les salles par étage
     */
    @GetMapping("/etage/{etageNumero}")
    public ResponseEntity<List<Salle>> getSallesByEtage(@PathVariable String etageNumero) {
        List<Salle> salles = salleService.getSallesByEtage(etageNumero);
        return ResponseEntity.ok(salles);
    }

    /**
     * Rechercher des salles par nom
     */
    @GetMapping("/search")
    public ResponseEntity<List<Salle>> searchSallesByNom(@RequestParam String nom) {
        List<Salle> salles = salleService.searchSallesByNom(nom);
        return ResponseEntity.ok(salles);
    }

    /**
     * Récupérer les salles disponibles pour une capacité donnée
     */
    @GetMapping("/disponibles")
    public ResponseEntity<List<Salle>> getSallesDisponibles(@RequestParam Integer capaciteRequise) {
        List<Salle> salles = salleService.getSallesDisponibles(capaciteRequise);
        return ResponseEntity.ok(salles);
    }

    /**
     * Récupérer les salles par type et capacité
     */
    @GetMapping("/type-capacite")
    public ResponseEntity<List<Salle>> getSallesByTypeAndCapacite(
            @RequestParam String type, 
            @RequestParam Integer capaciteMinimale) {
        List<Salle> salles = salleService.getSallesByTypeAndCapacite(type, capaciteMinimale);
        return ResponseEntity.ok(salles);
    }
}
