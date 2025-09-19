package com.aiservice.controller;

import com.aiservice.dto.CreateHoraireRequest;
import com.aiservice.model.Horaire;
import com.aiservice.service.HoraireService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/horaires")
public class HoraireController {

    @Autowired
    private HoraireService horaireService;

    /**
     * Récupérer tous les horaires
     */
    @GetMapping
    public ResponseEntity<List<Horaire>> getAllHoraires() {
        return ResponseEntity.ok(horaireService.getAllHoraires());
    }

    /**
     * Récupérer un horaire par son ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<Horaire> getHoraireById(@PathVariable Long id) {
        Optional<Horaire> horaire = horaireService.getHoraireById(id);
        return horaire.map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    /**
     * Récupérer tous les horaires par date
     */
    @GetMapping("/date/{date}")
    public ResponseEntity<List<Horaire>> getHorairesByDate(@PathVariable LocalDate date) {
        return ResponseEntity.ok(horaireService.getHorairesByDate(date));
    }

    /**
     * Récupérer tous les horaires par jour de semaine
     */
    @GetMapping("/jour/{jour}")
    public ResponseEntity<List<Horaire>> getHorairesByJour(@PathVariable String jour) {
        return ResponseEntity.ok(horaireService.getHorairesByJour(jour));
    }

    /**
     * Récupérer tous les horaires par heure de début
     */
    @GetMapping("/heure-debut/{heureDebut}")
    public ResponseEntity<List<Horaire>> getHorairesByHeureDebut(@PathVariable LocalTime heureDebut) {
        return ResponseEntity.ok(horaireService.getHorairesByHeureDebut(heureDebut));
    }

    /**
     * Récupérer tous les horaires par heure de fin
     */
    @GetMapping("/heure-fin/{heureFin}")
    public ResponseEntity<List<Horaire>> getHorairesByHeureFin(@PathVariable LocalTime heureFin) {
        return ResponseEntity.ok(horaireService.getHorairesByHeureFin(heureFin));
    }

    /**
     * Récupérer tous les horaires entre deux heures de début
     */
    @GetMapping("/heure-debut-between")
    public ResponseEntity<List<Horaire>> getHorairesByHeureDebutBetween(
            @RequestParam LocalTime heureDebutMin,
            @RequestParam LocalTime heureDebutMax) {
        return ResponseEntity.ok(horaireService.getHorairesByHeureDebutBetween(heureDebutMin, heureDebutMax));
    }

    /**
     * Récupérer tous les horaires par jour et heure de début
     */
    @GetMapping("/jour/{jour}/heure-debut/{heureDebut}")
    public ResponseEntity<List<Horaire>> getHorairesByJourAndHeureDebut(
            @PathVariable String jour,
            @PathVariable LocalTime heureDebut) {
        return ResponseEntity.ok(horaireService.getHorairesByJourAndHeureDebut(jour, heureDebut));
    }

    /**
     * Récupérer tous les horaires par date et heure de début
     */
    @GetMapping("/date/{date}/heure-debut/{heureDebut}")
    public ResponseEntity<List<Horaire>> getHorairesByDateAndHeureDebut(
            @PathVariable LocalDate date,
            @PathVariable LocalTime heureDebut) {
        return ResponseEntity.ok(horaireService.getHorairesByDateAndHeureDebut(date, heureDebut));
    }

    /**
     * Récupérer les horaires disponibles pour une date
     */
    @GetMapping("/disponibles/{date}")
    public ResponseEntity<List<Horaire>> getAvailableHoraires(@PathVariable LocalDate date) {
        return ResponseEntity.ok(horaireService.getAvailableHoraires(date));
    }

    /**
     * Vérifier si un horaire chevauche un autre
     */
    @PostMapping("/check-overlap")
    public ResponseEntity<Boolean> checkOverlap(@RequestBody @Valid CreateHoraireRequest request) {
        Horaire horaire = new Horaire();
        horaire.setDate(request.getDate());
        horaire.setJourSemaine(request.getJourSemaine());
        horaire.setHeureDebut(request.getHeureDebut());
        horaire.setHeureFin(request.getHeureFin());
        
        boolean hasOverlap = horaireService.hasOverlap(horaire);
        return ResponseEntity.ok(hasOverlap);
    }

    /**
     * Créer un nouvel horaire
     */
    @PostMapping
    public ResponseEntity<Horaire> createHoraire(@RequestBody @Valid CreateHoraireRequest request) {
        try {
            // Log the incoming request for debugging
            System.out.println("Creating horaire with request: " + request);
            
            Horaire horaire = new Horaire();
            horaire.setDate(request.getDate());
            horaire.setJourSemaine(request.getJourSemaine());
            horaire.setHeureDebut(request.getHeureDebut());
            horaire.setHeureFin(request.getHeureFin());
            
            // Vérifier si l'heure de fin est après l'heure de début
            if (request.getHeureFin().isBefore(request.getHeureDebut()) || 
                request.getHeureFin().equals(request.getHeureDebut())) {
                return ResponseEntity.badRequest()
                    .header("X-Error", "Heure de fin doit être après l'heure de début")
                    .body(null);
            }
            
            Horaire createdHoraire = horaireService.createHoraire(horaire);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdHoraire);
        } catch (Exception e) {
            System.err.println("Error creating horaire: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest()
                .header("X-Error", "Erreur lors de la création: " + e.getMessage())
                .body(null);
        }
    }

    /**
     * Mettre à jour un horaire existant
     */
    @PutMapping("/{id}")
    public ResponseEntity<Horaire> updateHoraire(@PathVariable Long id, @RequestBody @Valid CreateHoraireRequest request) {
        try {
            Optional<Horaire> existingHoraire = horaireService.getHoraireById(id);
            if (existingHoraire.isEmpty()) {
                return ResponseEntity.notFound().build();
            }
            
            Horaire horaire = existingHoraire.get();
            horaire.setDate(request.getDate());
            horaire.setJourSemaine(request.getJourSemaine());
            horaire.setHeureDebut(request.getHeureDebut());
            horaire.setHeureFin(request.getHeureFin());
            
            // Vérifier si l'heure de fin est après l'heure de début
            if (request.getHeureFin().isBefore(request.getHeureDebut()) || 
                request.getHeureFin().equals(request.getHeureDebut())) {
                return ResponseEntity.badRequest().body(null);
            }
            
            Horaire updatedHoraire = horaireService.updateHoraire(id, horaire);
            return ResponseEntity.ok(updatedHoraire);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Supprimer un horaire
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteHoraire(@PathVariable Long id) {
        try {
            horaireService.deleteHoraire(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Test endpoint
     */
    @GetMapping("/test")
    public ResponseEntity<String> test() {
        return ResponseEntity.ok("Horaires API is working!");
    }
}


