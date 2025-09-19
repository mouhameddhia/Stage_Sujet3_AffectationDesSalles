package com.aiservice.service;

import com.aiservice.dto.AffectationAutomatiqueRequest;
import com.aiservice.dto.AffectationAutomatiqueResponse;
import com.aiservice.model.*;
import com.aiservice.model.Salle;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AffectationOptimisationServiceImpl implements AffectationOptimisationService {

    @Autowired
    private SalleService salleService;

    @Autowired
    private GeminiApiService geminiApiService;

    @Override
    public AffectationAutomatiqueResponse optimiserAffectationSemaine(AffectationAutomatiqueRequest request) {
        List<Affectation> affectations = new ArrayList<>();
        LocalDate dateFinSemaine = request.getDateDebutSemaine().plusDays(6);
        
        // ÉTAPE 1 : Créer l'emploi du temps des matières par classe
        Map<String, List<Horaire>> emploiDuTempsParClasse = creerEmploiDuTemps(request);
        
        // ÉTAPE 2 : Utiliser Gemini API pour affecter les salles intelligemment
        affectations = affecterSallesAvecIA(emploiDuTempsParClasse, request);
        
        // ÉTAPE 3 : Optimisations post-traitement
        if (request.getOptimiserParBloc()) {
            affectations = optimiserRepartitionParBloc(affectations);
        }
        
        if (request.getEquilibrerCharge()) {
            affectations = equilibrerChargeSalles(affectations);
        }
        
        // Calculer les statistiques et métriques
        AffectationAutomatiqueResponse.StatistiquesOptimisation stats = calculerStatistiques(affectations);
        List<String> conflits = detecterConflits(affectations);
        Double scoreGlobal = calculerScoreGlobal(affectations);
        List<String> recommandations = genererRecommandations(affectations, scoreGlobal);
        
        // Créer la réponse
        AffectationAutomatiqueResponse response = new AffectationAutomatiqueResponse(affectations, 
                request.getDateDebutSemaine(), dateFinSemaine);
        response.setScoreGlobalOptimisation(scoreGlobal);
        response.setStatistiques(stats);
        response.setConflits(conflits);
        response.setRecommandations(recommandations);
        
        return response;
    }

    /**
     * ÉTAPE 1 : Créer l'emploi du temps des matières par classe
     */
    private Map<String, List<Horaire>> creerEmploiDuTemps(AffectationAutomatiqueRequest request) {
        Map<String, List<Horaire>> emploiDuTempsParClasse = new HashMap<>();
        
        // Générer les créneaux disponibles pour la semaine
        List<Horaire> creneauxDisponibles = genererCreneauxSemaine(request.getDateDebutSemaine());
        
        // Pour chaque classe, créer son emploi du temps
        for (Classe classe : request.getClasses()) {
            List<Horaire> emploiClasse = new ArrayList<>();
            
            // Trouver les matières de cette classe
            List<Matiere> matieresClasse = request.getMatieres().stream()
                    .filter(m -> m.getCapacite().equals(classe.getNombreEtudiants()))
                    .sorted(Comparator.comparing(Matiere::getPriorite).reversed())
                    .collect(Collectors.toList());
            
            // Assigner les matières aux créneaux disponibles
            for (Matiere matiere : matieresClasse) {
                Horaire creneau = trouverCreneauDisponible(matiere, creneauxDisponibles, emploiClasse);
                if (creneau != null) {
                    emploiClasse.add(creneau);
                    creneauxDisponibles.remove(creneau); // Marquer comme utilisé
                }
            }
            
            emploiDuTempsParClasse.put(classe.getNom(), emploiClasse);
        }
        
        return emploiDuTempsParClasse;
    }

    /**
     * ÉTAPE 2 : Utiliser Gemini API pour affecter les salles intelligemment
     */
    private List<Affectation> affecterSallesAvecIA(Map<String, List<Horaire>> emploiDuTempsParClasse, 
                                                   AffectationAutomatiqueRequest request) {
        List<Affectation> affectations = new ArrayList<>();
        List<Salle> sallesDisponibles = salleService.getAllSalles();
        
        // Préparer les données pour Gemini API
        String prompt = preparerPromptPourGemini(emploiDuTempsParClasse, sallesDisponibles, request);
        
        try {
            // Utiliser Gemini API pour l'optimisation
            String reponseGemini = geminiApiService.generateContent(prompt);
            affectations = parserReponseGemini(reponseGemini, emploiDuTempsParClasse, request);
        } catch (Exception e) {
            // Fallback : affectation manuelle si Gemini échoue
            affectations = affectationManuelle(emploiDuTempsParClasse, sallesDisponibles, request);
        }
        
        return affectations;
    }

    /**
     * Préparer le prompt pour Gemini API
     */
    private String preparerPromptPourGemini(Map<String, List<Horaire>> emploiDuTempsParClasse, 
                                           List<Salle> sallesDisponibles, 
                                           AffectationAutomatiqueRequest request) {
        StringBuilder prompt = new StringBuilder();
        prompt.append("Optimise l'affectation de salles pour un emploi du temps universitaire.\n\n");
        
        // Informations sur les salles
        prompt.append("SALLES DISPONIBLES:\n");
        for (Salle salle : sallesDisponibles) {
            prompt.append(String.format("- %s: Capacité=%d, Type=%s, Bloc=%s\n", 
                    salle.getNom(), salle.getCapacite(), salle.getType(), salle.getBlocNom()));
        }
        
        // Emploi du temps par classe
        prompt.append("\nEMPLOI DU TEMPS PAR CLASSE:\n");
        for (Map.Entry<String, List<Horaire>> entry : emploiDuTempsParClasse.entrySet()) {
            prompt.append(String.format("Classe: %s\n", entry.getKey()));
            for (Horaire horaire : entry.getValue()) {
                prompt.append(String.format("  - %s %s-%s\n", 
                        horaire.getJourSemaine(), horaire.getHeureDebut(), horaire.getHeureFin()));
            }
        }
        
        // Contraintes et préférences
        prompt.append("\nCONTRAINTES:\n");
        prompt.append("- Optimiser par bloc pour minimiser les déplacements\n");
        prompt.append("- Respecter les capacités des salles\n");
        prompt.append("- Éviter les conflits temporels\n");
        prompt.append("- Prioriser les salles avec équipements appropriés\n");
        
        prompt.append("\nRetourne une liste d'affectations au format JSON avec: classe, matiere, salle, date, heureDebut, heureFin, scoreOptimisation");
        
        return prompt.toString();
    }

    /**
     * Parser la réponse de Gemini API
     */
    private List<Affectation> parserReponseGemini(String reponseGemini, 
                                                 Map<String, List<Horaire>> emploiDuTempsParClasse,
                                                 AffectationAutomatiqueRequest request) {
        List<Affectation> affectations = new ArrayList<>();
        
        try {
            // Parser la réponse JSON de Gemini
            // Pour l'instant, on utilise une logique simplifiée
            for (Map.Entry<String, List<Horaire>> entry : emploiDuTempsParClasse.entrySet()) {
                String nomClasse = entry.getKey();
                List<Horaire> horaires = entry.getValue();
                
                Classe classe = request.getClasses().stream()
                        .filter(c -> c.getNom().equals(nomClasse))
                        .findFirst().orElse(null);
                
                if (classe != null) {
                    for (Horaire horaire : horaires) {
                                                 // Trouver la meilleure salle pour ce créneau
                         Salle meilleureSalle = trouverMeilleureSallePourCreneau(horaire, classe, request);
                         if (meilleureSalle != null) {
                             // Créer une affectation avec les paramètres corrects
                             Affectation affectation = new Affectation(classe, null, horaire, meilleureSalle);
                            affectation.setDate(horaire.getDate());
                            affectation.setScoreOptimisation(calculerScoreAffectation(affectation, affectations));
                            affectations.add(affectation);
                        }
                    }
                }
            }
        } catch (Exception e) {
            // En cas d'erreur de parsing, utiliser l'affectation manuelle
            return affectationManuelle(emploiDuTempsParClasse, salleService.getAllSalles(), request);
        }
        
        return affectations;
    }

    /**
     * Affectation manuelle (fallback)
     */
    private List<Affectation> affectationManuelle(Map<String, List<Horaire>> emploiDuTempsParClasse,
                                                 List<Salle> sallesDisponibles,
                                                 AffectationAutomatiqueRequest request) {
        List<Affectation> affectations = new ArrayList<>();
        
        for (Map.Entry<String, List<Horaire>> entry : emploiDuTempsParClasse.entrySet()) {
            String nomClasse = entry.getKey();
            List<Horaire> horaires = entry.getValue();
            
            Classe classe = request.getClasses().stream()
                    .filter(c -> c.getNom().equals(nomClasse))
                    .findFirst().orElse(null);
            
            if (classe != null) {
                for (Horaire horaire : horaires) {
                    Salle salle = trouverSalleCompatible(sallesDisponibles, classe, horaire, affectations);
                    if (salle != null) {
                        // Créer une affectation avec les paramètres corrects
                        Affectation affectation = new Affectation(classe, null, horaire, salle);
                        affectation.setDate(horaire.getDate());
                        affectation.setScoreOptimisation(calculerScoreAffectation(affectation, affectations));
                        affectations.add(affectation);
                    }
                }
            }
        }
        
        return affectations;
    }

    // Méthodes utilitaires existantes...
    private List<Horaire> genererCreneauxSemaine(LocalDate dateDebut) {
        List<Horaire> creneaux = new ArrayList<>();
        LocalTime[] heuresDebut = {
            LocalTime.of(8, 0), LocalTime.of(9, 0), LocalTime.of(10, 0), 
            LocalTime.of(11, 0), LocalTime.of(14, 0), LocalTime.of(15, 0), 
            LocalTime.of(16, 0), LocalTime.of(17, 0)
        };
        
        for (int jour = 0; jour < 5; jour++) {
            LocalDate date = dateDebut.plusDays(jour);
            DayOfWeek jourSemaine = date.getDayOfWeek();
            
            for (LocalTime heureDebut : heuresDebut) {
                LocalTime heureFin = heureDebut.plusHours(1);
                creneaux.add(new Horaire(date, jourSemaine.toString(), heureDebut, heureFin));
            }
        }
        
        return creneaux;
    }

    private Horaire trouverCreneauDisponible(Matiere matiere, List<Horaire> creneauxDisponibles, 
                                           List<Horaire> emploiClasse) {
        return creneauxDisponibles.stream()
                .filter(creneau -> matiere.getJoursDisponibles().contains(creneau.getJourSemaine()))
                .filter(creneau -> creneau.getHeureDebut().isAfter(matiere.getHeureDebutMin()))
                .filter(creneau -> creneau.getHeureFin().isBefore(matiere.getHeureFinMax()))
                .filter(creneau -> !emploiClasse.contains(creneau))
                .findFirst()
                .orElse(null);
    }

    private Salle trouverMeilleureSallePourCreneau(Horaire horaire, Classe classe, 
                                                 AffectationAutomatiqueRequest request) {
        List<Salle> sallesDisponibles = salleService.getAllSalles();
        return sallesDisponibles.stream()
                .filter(salle -> salle.getCapacite() >= classe.getNombreEtudiants())
                .findFirst()
                .orElse(null);
    }

        private Salle trouverSalleCompatible(List<Salle> sallesDisponibles, Classe classe, 
                                      Horaire horaire, List<Affectation> affectationsExistantes) {
        return sallesDisponibles.stream()
                .filter(salle -> salle.getCapacite() >= classe.getNombreEtudiants())
                .filter(salle -> !estSalleOccupee(salle, horaire, affectationsExistantes))
                .findFirst()
                .orElse(null);
    }

    private boolean estSalleOccupee(Salle salle, Horaire horaire, List<Affectation> affectationsExistantes) {
        return affectationsExistantes.stream()
                .anyMatch(a -> a.getSalle().getId().equals(salle.getId()) && 
                              a.getDate().equals(horaire.getDate()) && 
                              a.chevauche(new Affectation(null, null, horaire, salle)));
    }

    // Méthodes existantes pour les autres fonctionnalités...
    @Override
    public List<Affectation> optimiserAffectationJournee(LocalDate date, List<Affectation> affectationsExistantes) {
        return affectationsExistantes.stream()
                .filter(a -> a.getDate().equals(date))
                .collect(Collectors.toList());
    }

    @Override
    public Double calculerScoreAffectation(Affectation affectation, List<Affectation> affectationsExistantes) {
        double score = 0.0;
        
        // Score de capacité (40%)
        double scoreCapacite = calculerScoreCapacite(affectation);
        score += scoreCapacite * 0.4;
        
        // Score de localisation (30%)
        double scoreLocalisation = calculerScoreLocalisation(affectation, affectationsExistantes);
        score += scoreLocalisation * 0.3;
        
        // Score d'équipements (20%)
        double scoreEquipements = calculerScoreEquipements(affectation);
        score += scoreEquipements * 0.2;
        
        // Score de priorité (10%)
        double scorePriorite = calculerScorePriorite(affectation);
        score += scorePriorite * 0.1;
        
        return Math.min(100.0, score);
    }

    @Override
    public List<String> detecterConflits(List<Affectation> affectations) {
        List<String> conflits = new ArrayList<>();
        
        for (int i = 0; i < affectations.size(); i++) {
            for (int j = i + 1; j < affectations.size(); j++) {
                Affectation a1 = affectations.get(i);
                Affectation a2 = affectations.get(j);
                
                if (a1.chevauche(a2)) {
                    conflits.add(String.format("Conflit: %s et %s se chevauchent", 
                            a1.getDescription(), a2.getDescription()));
                }
            }
        }
        
        return conflits;
    }

    @Override
    public List<String> genererRecommandations(List<Affectation> affectations, Double scoreGlobal) {
        List<String> recommandations = new ArrayList<>();
        
        if (scoreGlobal < 70.0) {
            recommandations.add("Considérer l'ajout de salles supplémentaires pour améliorer l'optimisation");
        }
        
        Map<String, Long> repartitionBloc = affectations.stream()
                .collect(Collectors.groupingBy(a -> a.getSalle().getBlocNom(), Collectors.counting()));
        
        if (repartitionBloc.size() > 1) {
            recommandations.add("Optimiser la répartition par bloc pour réduire les déplacements");
        }
        
        return recommandations;
    }

    @Override
    public List<Affectation> optimiserRepartitionParBloc(List<Affectation> affectations) {
        return affectations; // Simplifié pour l'instant
    }

    @Override
    public List<Affectation> equilibrerChargeSalles(List<Affectation> affectations) {
        return affectations; // Simplifié pour l'instant
    }

    private double calculerScoreCapacite(Affectation affectation) {
        if (affectation.getEstReunion()) {
            return 100.0;
        }
        
        int capaciteSalle = affectation.getSalle().getCapacite();
        int capaciteRequise = affectation.getClasse().getNombreEtudiants();
        
        if (capaciteSalle >= capaciteRequise && capaciteSalle <= capaciteRequise * 1.5) {
            return 100.0;
        } else if (capaciteSalle < capaciteRequise) {
            return 0.0;
        } else {
            return 100.0 - (capaciteSalle - capaciteRequise) * 2;
        }
    }

    private double calculerScoreLocalisation(Affectation affectation, List<Affectation> affectationsExistantes) {
        if (affectation.getEstReunion()) {
            return 100.0;
        }
        
        // Simplified scoring without bloc preference
        return 80.0; // Default score for location
    }

    private double calculerScoreEquipements(Affectation affectation) {
        return 80.0; // Simplifié pour l'instant
    }

    private double calculerScorePriorite(Affectation affectation) {
        return 100.0; // Simplifié pour l'instant
    }

    private AffectationAutomatiqueResponse.StatistiquesOptimisation calculerStatistiques(List<Affectation> affectations) {
        AffectationAutomatiqueResponse.StatistiquesOptimisation stats = 
                new AffectationAutomatiqueResponse.StatistiquesOptimisation();
        
        stats.setTotalAffectations(affectations.size());
        stats.setAffectationsCours((int) affectations.stream().filter(a -> !a.getEstReunion()).count());
        stats.setAffectationsReunions((int) affectations.stream().filter(Affectation::getEstReunion).count());
        
        double scoreMoyen = affectations.stream()
                .mapToDouble(a -> a.getScoreOptimisation() != null ? a.getScoreOptimisation() : 0.0)
                .average()
                .orElse(0.0);
        stats.setScoreMoyenAffectation(scoreMoyen);
        
        long nombreSallesUtilisees = affectations.stream()
                .map(a -> a.getSalle().getId())
                .distinct()
                .count();
        stats.setNombreSallesUtilisees((int) nombreSallesUtilisees);
        
        Map<String, Integer> repartitionBloc = affectations.stream()
                .collect(Collectors.groupingBy(a -> a.getSalle().getBlocNom(), 
                        Collectors.collectingAndThen(Collectors.counting(), Long::intValue)));
        stats.setRepartitionParBloc(repartitionBloc);
        
        Map<String, Integer> repartitionType = affectations.stream()
                .collect(Collectors.groupingBy(a -> a.getSalle().getType(), 
                        Collectors.collectingAndThen(Collectors.counting(), Long::intValue)));
        stats.setRepartitionParType(repartitionType);
        
        return stats;
    }

    private Double calculerScoreGlobal(List<Affectation> affectations) {
        if (affectations.isEmpty()) {
            return 0.0;
        }
        
        double scoreMoyen = affectations.stream()
                .mapToDouble(a -> a.getScoreOptimisation() != null ? a.getScoreOptimisation() : 0.0)
                .average()
                .orElse(0.0);
        
        List<String> conflits = detecterConflits(affectations);
        double penaliteConflits = conflits.size() * 5.0;
        
        return Math.max(0.0, scoreMoyen - penaliteConflits);
    }
}
