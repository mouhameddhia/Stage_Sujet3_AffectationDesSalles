package com.aiservice.service;

import com.aiservice.model.Affectation;
import com.aiservice.model.Horaire;
import org.springframework.stereotype.Service;

import java.time.LocalTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ConflictDetectionService {

    /**
     * Détecte les conflits horaires dans une liste d'affectations
     */
    public List<ConflictInfo> detectConflicts(List<Affectation> affectations) {
        System.out.println("🔍 Détection des conflits horaires...");
        
        List<ConflictInfo> conflicts = new ArrayList<>();
        
        // Grouper les affectations par salle et par date
        Map<String, List<Affectation>> affectationsBySalleAndDate = affectations.stream()
            .filter(a -> a.getSalle() != null && a.getDate() != null)
            .collect(Collectors.groupingBy(a -> 
                a.getSalle().getId() + "_" + a.getDate().toString()));
        
        for (Map.Entry<String, List<Affectation>> entry : affectationsBySalleAndDate.entrySet()) {
            List<Affectation> affectationsSameSalleDate = entry.getValue();
            
            // Vérifier les conflits entre toutes les paires d'affectations
            for (int i = 0; i < affectationsSameSalleDate.size(); i++) {
                for (int j = i + 1; j < affectationsSameSalleDate.size(); j++) {
                    Affectation a1 = affectationsSameSalleDate.get(i);
                    Affectation a2 = affectationsSameSalleDate.get(j);
                    
                    if (hasTimeConflict(a1, a2)) {
                        ConflictInfo conflict = new ConflictInfo();
                        conflict.setAffectation1(a1);
                        conflict.setAffectation2(a2);
                        conflict.setSalle(a1.getSalle());
                        conflict.setDate(a1.getDate());
                        conflict.setConflictType("HORAIRE");
                        conflict.setDescription(String.format(
                            "Conflit horaire: %s (%s) et %s (%s) dans la salle %s le %s",
                            a1.getClasse().getNom(), a1.getHoraire().getJourSemaine(),
                            a2.getClasse().getNom(), a2.getHoraire().getJourSemaine(),
                            a1.getSalle().getNom(), a1.getDate()
                        ));
                        
                        conflicts.add(conflict);
                        System.out.println("⚠️ Conflit détecté: " + conflict.getDescription());
                    }
                }
            }
        }
        
        System.out.println("📊 " + conflicts.size() + " conflits détectés");
        return conflicts;
    }

    /**
     * Vérifie s'il y a un conflit horaire entre deux affectations
     */
    private boolean hasTimeConflict(Affectation a1, Affectation a2) {
        if (a1.getHoraire() == null || a2.getHoraire() == null) {
            return false;
        }
        
        Horaire h1 = a1.getHoraire();
        Horaire h2 = a2.getHoraire();
        
        // Vérifier si c'est le même jour de la semaine
        if (!h1.getJourSemaine().equals(h2.getJourSemaine())) {
            return false;
        }
        
        // Vérifier si les créneaux se chevauchent
        LocalTime debut1 = h1.getHeureDebut();
        LocalTime fin1 = h1.getHeureFin();
        LocalTime debut2 = h2.getHeureDebut();
        LocalTime fin2 = h2.getHeureFin();
        
        // Deux créneaux se chevauchent si:
        // - Le début de l'un est avant la fin de l'autre ET
        // - Le début de l'autre est avant la fin du premier
        return (debut1.isBefore(fin2) && debut2.isBefore(fin1));
    }

    /**
     * Calcule le score de cohérence des salles pour une classe
     */
    public double calculateCoherenceScore(Long classeId, List<Affectation> affectations) {
        List<Affectation> classeAffectations = affectations.stream()
            .filter(a -> a.getClasse() != null && a.getClasse().getId().equals(classeId))
            .filter(a -> a.getSalle() != null)
            .collect(Collectors.toList());
        
        if (classeAffectations.isEmpty()) {
            return 0.0;
        }
        
        // Compter le nombre de salles différentes utilisées
        Set<Long> sallesUtilisees = classeAffectations.stream()
            .map(a -> a.getSalle().getId())
            .collect(Collectors.toSet());
        
        int nombreSallesDifferentes = sallesUtilisees.size();
        int totalAffectations = classeAffectations.size();
        
        // Score basé sur le nombre de salles différentes
        // Plus le nombre de salles différentes est faible, plus le score est élevé
        double score = Math.max(0.0, 1.0 - (nombreSallesDifferentes - 1) * 0.2);
        
        System.out.println(String.format("📊 Classe %d: %d affectations, %d salles différentes, score: %.2f", 
            classeId, totalAffectations, nombreSallesDifferentes, score));
        
        return score;
    }

    /**
     * Valide qu'une affectation peut être assignée à une salle sans conflit
     */
    public boolean canAssignToSalle(Affectation affectation, Long salleId, List<Affectation> existingAffectations) {
        if (affectation.getHoraire() == null || affectation.getDate() == null) {
            return false;
        }
        
        // Vérifier les conflits avec les affectations existantes
        for (Affectation existing : existingAffectations) {
            if (existing.getSalle() != null && 
                existing.getSalle().getId().equals(salleId) &&
                existing.getDate() != null &&
                existing.getDate().equals(affectation.getDate()) &&
                existing.getHoraire() != null &&
                hasTimeConflict(affectation, existing)) {
                return false;
            }
        }
        
        return true;
    }

    /**
     * Trouve les salles disponibles pour une affectation donnée
     */
    public List<Long> findAvailableSalles(Affectation affectation, List<Long> allSalleIds, 
                                        List<Affectation> existingAffectations) {
        return allSalleIds.stream()
            .filter(salleId -> canAssignToSalle(affectation, salleId, existingAffectations))
            .collect(Collectors.toList());
    }

    /**
     * Classe pour représenter un conflit
     */
    public static class ConflictInfo {
        private Affectation affectation1;
        private Affectation affectation2;
        private com.aiservice.model.Salle salle;
        private java.time.LocalDate date;
        private String conflictType;
        private String description;

        // Getters et setters
        public Affectation getAffectation1() { return affectation1; }
        public void setAffectation1(Affectation affectation1) { this.affectation1 = affectation1; }

        public Affectation getAffectation2() { return affectation2; }
        public void setAffectation2(Affectation affectation2) { this.affectation2 = affectation2; }

        public com.aiservice.model.Salle getSalle() { return salle; }
        public void setSalle(com.aiservice.model.Salle salle) { this.salle = salle; }

        public java.time.LocalDate getDate() { return date; }
        public void setDate(java.time.LocalDate date) { this.date = date; }

        public String getConflictType() { return conflictType; }
        public void setConflictType(String conflictType) { this.conflictType = conflictType; }

        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
    }
}
