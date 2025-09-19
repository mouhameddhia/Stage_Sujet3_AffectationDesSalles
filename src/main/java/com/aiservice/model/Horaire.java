package com.aiservice.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalTime;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonFormat;

@Entity
@Table(name = "horaires")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Horaire {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "date")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate date;
    
    @Column(name = "jour_semaine", nullable = false, length = 20)
    private String jourSemaine; // Lundi, Mardi, etc.
    
    @Column(name = "heure_debut", nullable = false)
    @JsonFormat(pattern = "HH:mm:ss")
    private LocalTime heureDebut;
    
    @Column(name = "heure_fin", nullable = false)
    @JsonFormat(pattern = "HH:mm:ss")
    private LocalTime heureFin;

    // Constructors
    public Horaire() {}

    public Horaire(String jourSemaine, LocalTime heureDebut, LocalTime heureFin) {
        this.jourSemaine = jourSemaine;
        this.heureDebut = heureDebut;
        this.heureFin = heureFin;
    }
    
    public Horaire(LocalDate date, String jourSemaine, LocalTime heureDebut, LocalTime heureFin) {
        this.date = date;
        this.jourSemaine = jourSemaine;
        this.heureDebut = heureDebut;
        this.heureFin = heureFin;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }
    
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

    // Méthodes utilitaires
    public boolean chevauche(Horaire autre) {
        return !(this.heureFin.isBefore(autre.heureDebut) || autre.heureFin.isBefore(this.heureDebut));
    }
}
