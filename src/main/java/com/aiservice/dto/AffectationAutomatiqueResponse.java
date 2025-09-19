package com.aiservice.dto;

import com.aiservice.model.Affectation;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public class AffectationAutomatiqueResponse {
    private List<Affectation> affectations;
    private LocalDate dateDebutSemaine;
    private LocalDate dateFinSemaine;
    private Double scoreGlobalOptimisation; // Score global de l'optimisation (0-100)
    private StatistiquesOptimisation statistiques;
    private List<String> conflits; // Liste des conflits détectés
    private List<String> recommandations; // Recommandations d'amélioration
    private Map<String, Object> metriques; // Métriques détaillées

    // Constructors
    public AffectationAutomatiqueResponse() {}

    public AffectationAutomatiqueResponse(List<Affectation> affectations, LocalDate dateDebutSemaine, 
                                        LocalDate dateFinSemaine) {
        this.affectations = affectations;
        this.dateDebutSemaine = dateDebutSemaine;
        this.dateFinSemaine = dateFinSemaine;
    }

    // Getters and Setters
    public List<Affectation> getAffectations() {
        return affectations;
    }

    public void setAffectations(List<Affectation> affectations) {
        this.affectations = affectations;
    }

    public LocalDate getDateDebutSemaine() {
        return dateDebutSemaine;
    }

    public void setDateDebutSemaine(LocalDate dateDebutSemaine) {
        this.dateDebutSemaine = dateDebutSemaine;
    }

    public LocalDate getDateFinSemaine() {
        return dateFinSemaine;
    }

    public void setDateFinSemaine(LocalDate dateFinSemaine) {
        this.dateFinSemaine = dateFinSemaine;
    }

    public Double getScoreGlobalOptimisation() {
        return scoreGlobalOptimisation;
    }

    public void setScoreGlobalOptimisation(Double scoreGlobalOptimisation) {
        this.scoreGlobalOptimisation = scoreGlobalOptimisation;
    }

    public StatistiquesOptimisation getStatistiques() {
        return statistiques;
    }

    public void setStatistiques(StatistiquesOptimisation statistiques) {
        this.statistiques = statistiques;
    }

    public List<String> getConflits() {
        return conflits;
    }

    public void setConflits(List<String> conflits) {
        this.conflits = conflits;
    }

    public List<String> getRecommandations() {
        return recommandations;
    }

    public void setRecommandations(List<String> recommandations) {
        this.recommandations = recommandations;
    }

    public Map<String, Object> getMetriques() {
        return metriques;
    }

    public void setMetriques(Map<String, Object> metriques) {
        this.metriques = metriques;
    }

    // Classe interne pour les statistiques
    public static class StatistiquesOptimisation {
        private Integer totalAffectations;
        private Integer affectationsCours;
        private Integer affectationsReunions;
        private Double tauxUtilisationMoyen; // Pourcentage d'utilisation des salles
        private Double scoreMoyenAffectation; // Score moyen des affectations
        private Integer nombreConflits;
        private Integer nombreSallesUtilisees;
        private Map<String, Integer> repartitionParBloc; // Répartition par bloc
        private Map<String, Integer> repartitionParType; // Répartition par type de salle

        // Constructors
        public StatistiquesOptimisation() {}

        // Getters and Setters
        public Integer getTotalAffectations() {
            return totalAffectations;
        }

        public void setTotalAffectations(Integer totalAffectations) {
            this.totalAffectations = totalAffectations;
        }

        public Integer getAffectationsCours() {
            return affectationsCours;
        }

        public void setAffectationsCours(Integer affectationsCours) {
            this.affectationsCours = affectationsCours;
        }

        public Integer getAffectationsReunions() {
            return affectationsReunions;
        }

        public void setAffectationsReunions(Integer affectationsReunions) {
            this.affectationsReunions = affectationsReunions;
        }

        public Double getTauxUtilisationMoyen() {
            return tauxUtilisationMoyen;
        }

        public void setTauxUtilisationMoyen(Double tauxUtilisationMoyen) {
            this.tauxUtilisationMoyen = tauxUtilisationMoyen;
        }

        public Double getScoreMoyenAffectation() {
            return scoreMoyenAffectation;
        }

        public void setScoreMoyenAffectation(Double scoreMoyenAffectation) {
            this.scoreMoyenAffectation = scoreMoyenAffectation;
        }

        public Integer getNombreConflits() {
            return nombreConflits;
        }

        public void setNombreConflits(Integer nombreConflits) {
            this.nombreConflits = nombreConflits;
        }

        public Integer getNombreSallesUtilisees() {
            return nombreSallesUtilisees;
        }

        public void setNombreSallesUtilisees(Integer nombreSallesUtilisees) {
            this.nombreSallesUtilisees = nombreSallesUtilisees;
        }

        public Map<String, Integer> getRepartitionParBloc() {
            return repartitionParBloc;
        }

        public void setRepartitionParBloc(Map<String, Integer> repartitionParBloc) {
            this.repartitionParBloc = repartitionParBloc;
        }

        public Map<String, Integer> getRepartitionParType() {
            return repartitionParType;
        }

        public void setRepartitionParType(Map<String, Integer> repartitionParType) {
            this.repartitionParType = repartitionParType;
        }
    }
}
