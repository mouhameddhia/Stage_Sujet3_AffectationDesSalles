package com.aiservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import java.time.LocalDate;
import java.time.LocalTime;

public class CreateHoraireRequest {
    
    @NotNull(message = "La date est obligatoire")
    private LocalDate date;
    
    @NotBlank(message = "Le jour de la semaine est obligatoire")
    @Pattern(regexp = "^(LUNDI|MARDI|MERCREDI|JEUDI|VENDREDI|SAMEDI|DIMANCHE|Lundi|Mardi|Mercredi|Jeudi|Vendredi|Samedi|Dimanche)$", 
             message = "Le jour doit être: LUNDI, MARDI, MERCREDI, JEUDI, VENDREDI, SAMEDI, DIMANCHE ou Lundi, Mardi, Mercredi, Jeudi, Vendredi, Samedi, Dimanche")
    private String jourSemaine;
    
    @NotNull(message = "L'heure de début est obligatoire")
    private LocalTime heureDebut;
    
    @NotNull(message = "L'heure de fin est obligatoire")
    private LocalTime heureFin;

    // Constructors
    public CreateHoraireRequest() {}

    public CreateHoraireRequest(LocalDate date, String jourSemaine, LocalTime heureDebut, LocalTime heureFin) {
        this.date = date;
        this.jourSemaine = jourSemaine;
        this.heureDebut = heureDebut;
        this.heureFin = heureFin;
    }

    // Getters and Setters
    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    public String getJourSemaine() {
        return jourSemaine;
    }

    public void setJourSemaine(String jourSemaine) {
        this.jourSemaine = jourSemaine;
    }

    public LocalTime getHeureDebut() {
        return heureDebut;
    }

    public void setHeureDebut(LocalTime heureDebut) {
        this.heureDebut = heureDebut;
    }

    public LocalTime getHeureFin() {
        return heureFin;
    }

    public void setHeureFin(LocalTime heureFin) {
        this.heureFin = heureFin;
    }
    
    @Override
    public String toString() {
        return "CreateHoraireRequest{" +
                "date=" + date +
                ", jourSemaine='" + jourSemaine + '\'' +
                ", heureDebut=" + heureDebut +
                ", heureFin=" + heureFin +
                '}';
    }
}
