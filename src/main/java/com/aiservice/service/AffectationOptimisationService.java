package com.aiservice.service;

import com.aiservice.dto.AffectationAutomatiqueRequest;
import com.aiservice.dto.AffectationAutomatiqueResponse;
import com.aiservice.model.Affectation;
import java.time.LocalDate;
import java.util.List;

public interface AffectationOptimisationService {
    
    /**
     * Optimise l'affectation automatique de salles pour une semaine complète
     */
    AffectationAutomatiqueResponse optimiserAffectationSemaine(AffectationAutomatiqueRequest request);
    
    /**
     * Optimise l'affectation pour une journée spécifique
     */
    List<Affectation> optimiserAffectationJournee(LocalDate date, List<Affectation> affectationsExistantes);
    
    /**
     * Calcule le score d'optimisation pour une affectation donnée
     */
    Double calculerScoreAffectation(Affectation affectation, List<Affectation> affectationsExistantes);
    
    /**
     * Vérifie les conflits dans les affectations
     */
    List<String> detecterConflits(List<Affectation> affectations);
    
    /**
     * Génère des recommandations d'amélioration
     */
    List<String> genererRecommandations(List<Affectation> affectations, Double scoreGlobal);
    
    /**
     * Optimise la répartition par bloc pour minimiser les déplacements
     */
    List<Affectation> optimiserRepartitionParBloc(List<Affectation> affectations);
    
    /**
     * Équilibre la charge d'utilisation des salles
     */
    List<Affectation> equilibrerChargeSalles(List<Affectation> affectations);
}
