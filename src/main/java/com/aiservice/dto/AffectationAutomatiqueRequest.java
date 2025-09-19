package com.aiservice.dto;

import com.aiservice.model.Classe;
import com.aiservice.model.Matiere;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.List;

public class AffectationAutomatiqueRequest {
    @NotNull(message = "La date de début de la semaine est requise")
    private LocalDate dateDebutSemaine;
    
    @NotNull(message = "La liste des classes est requise")
    private List<Classe> classes;
    
    @NotNull(message = "La liste des matières est requise")
    private List<Matiere> matieres;
    
    private List<ReunionRequest> reunions; // Réunions à planifier
    private Boolean optimiserParBloc = true; // Optimiser pour minimiser les déplacements
    private Boolean respecterPreferences = true; // Respecter les préférences des professeurs
    private Boolean equilibrerCharge = true; // Équilibrer la charge des salles
    private Integer prioriteMaximale = 5; // Priorité maximale pour les cours importants
    private String strategieOptimisation = "HYBRIDE"; // CAPACITE, LOCALISATION, HYBRIDE

    // Constructors
    public AffectationAutomatiqueRequest() {}

    public AffectationAutomatiqueRequest(LocalDate dateDebutSemaine, List<Classe> classes, List<Matiere> matieres) {
        this.dateDebutSemaine = dateDebutSemaine;
        this.classes = classes;
        this.matieres = matieres;
    }

    // Getters and Setters
    public LocalDate getDateDebutSemaine() {
        return dateDebutSemaine;
    }

    public void setDateDebutSemaine(LocalDate dateDebutSemaine) {
        this.dateDebutSemaine = dateDebutSemaine;
    }

    public List<Classe> getClasses() {
        return classes;
    }

    public void setClasses(List<Classe> classes) {
        this.classes = classes;
    }

    public List<Matiere> getMatieres() {
        return matieres;
    }

    public void setMatieres(List<Matiere> matieres) {
        this.matieres = matieres;
    }

    public List<ReunionRequest> getReunions() {
        return reunions;
    }

    public void setReunions(List<ReunionRequest> reunions) {
        this.reunions = reunions;
    }

    public Boolean getOptimiserParBloc() {
        return optimiserParBloc;
    }

    public void setOptimiserParBloc(Boolean optimiserParBloc) {
        this.optimiserParBloc = optimiserParBloc;
    }

    public Boolean getRespecterPreferences() {
        return respecterPreferences;
    }

    public void setRespecterPreferences(Boolean respecterPreferences) {
        this.respecterPreferences = respecterPreferences;
    }

    public Boolean getEquilibrerCharge() {
        return equilibrerCharge;
    }

    public void setEquilibrerCharge(Boolean equilibrerCharge) {
        this.equilibrerCharge = equilibrerCharge;
    }

    public Integer getPrioriteMaximale() {
        return prioriteMaximale;
    }

    public void setPrioriteMaximale(Integer prioriteMaximale) {
        this.prioriteMaximale = prioriteMaximale;
    }

    public String getStrategieOptimisation() {
        return strategieOptimisation;
    }

    public void setStrategieOptimisation(String strategieOptimisation) {
        this.strategieOptimisation = strategieOptimisation;
    }

    // Classe interne pour les réunions
    public static class ReunionRequest {
        private String nom;
        private String type; // REUNION_DEPARTEMENT, REUNION_PEDAGOGIQUE, AUTRE
        private Integer nombreParticipants;
        private Integer dureeMinutes;
        private String blocPrefere;
        private Integer priorite; // 1-5

        // Constructors
        public ReunionRequest() {}

        public ReunionRequest(String nom, String type, Integer nombreParticipants, Integer dureeMinutes) {
            this.nom = nom;
            this.type = type;
            this.nombreParticipants = nombreParticipants;
            this.dureeMinutes = dureeMinutes;
            this.priorite = 3;
        }

        // Getters and Setters
        public String getNom() {
            return nom;
        }

        public void setNom(String nom) {
            this.nom = nom;
        }

        public String getType() {
            return type;
        }

        public void setType(String type) {
            this.type = type;
        }

        public Integer getNombreParticipants() {
            return nombreParticipants;
        }

        public void setNombreParticipants(Integer nombreParticipants) {
            this.nombreParticipants = nombreParticipants;
        }

        public Integer getDureeMinutes() {
            return dureeMinutes;
        }

        public void setDureeMinutes(Integer dureeMinutes) {
            this.dureeMinutes = dureeMinutes;
        }

        public String getBlocPrefere() {
            return blocPrefere;
        }

        public void setBlocPrefere(String blocPrefere) {
            this.blocPrefere = blocPrefere;
        }

        public Integer getPriorite() {
            return priorite;
        }

        public void setPriorite(Integer priorite) {
            this.priorite = priorite;
        }
    }
}
