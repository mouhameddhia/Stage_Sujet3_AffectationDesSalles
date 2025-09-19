package com.aiservice.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.List;

@Entity
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
@Table(name = "matieres")
public class Matiere {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "nom", nullable = false, length = 100)
    private String nom; // ex: Algorithmes
    
    @Column(name = "code", nullable = false, unique = true, length = 20)
    private String code; // ex: INF101
    
    @Column(name = "duree_minutes", nullable = false)
    private Integer dureeMinutes; // ex: 90
    
    @Column(name = "type", length = 20)
    private String type; // CM, TD, TP
    
    @Column(name = "niveau", length = 50)
    private String niveau; // ex: L1, M1, "Première année"
    
    @Column(name = "capacite", nullable = true)
    private Integer capacite; // nombre d'étudiants
    
    @Column(name = "professeur", length = 100)
    private String professeur; // nom du professeur
    
    @Transient
    private List<String> equipementsRequises;
    
    @Column(name = "type_salle_requise", length = 50)
    private String typeSalleRequise; // Amphi, Salle TD, Salle TP
    
    @Column(name = "capacite_minimale")
    private Integer capaciteMinimale;
    
    @Transient
    private List<DayOfWeek> joursDisponibles;
    
    @Column(name = "heure_debut_min")
    private LocalTime heureDebutMin;
    
    @Column(name = "heure_fin_max")
    private LocalTime heureFinMax;
    
    @Column(name = "priorite")
    private Integer priorite;

    // Foreign key relationship to Classe
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "classe_id", nullable = true)
    private Classe classe;

    // Constructors
    public Matiere() {}

    public Matiere(String nom, String code, Integer dureeMinutes, String professeur) {
        this.nom = nom;
        this.code = code;
        this.dureeMinutes = dureeMinutes;
        this.professeur = professeur;
    }
    
    public Matiere(Long id, String nom, String code, Integer dureeMinutes, String type, Integer capacite, String professeur) {
        this.id = id;
        this.nom = nom;
        this.code = code;
        this.dureeMinutes = dureeMinutes;
        this.type = type;
        this.capacite = capacite;
        this.professeur = professeur;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getNom() {
        return nom;
    }

    public void setNom(String nom) {
        this.nom = nom;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public Integer getDureeMinutes() {
        return dureeMinutes;
    }

    public void setDureeMinutes(Integer dureeMinutes) {
        this.dureeMinutes = dureeMinutes;
    }
    
    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }
    
    public String getNiveau() {
        return niveau;
    }
    
    public void setNiveau(String niveau) {
        this.niveau = niveau;
    }
    
    public Integer getCapacite() {
        return capacite;
    }

    public void setCapacite(Integer capacite) {
        this.capacite = capacite;
    }

    public String getProfesseur() {
        return professeur;
    }

    public void setProfesseur(String professeur) {
        this.professeur = professeur;
    }
    
    public List<String> getEquipementsRequises() {
        return equipementsRequises;
    }

    public void setEquipementsRequises(List<String> equipementsRequises) {
        this.equipementsRequises = equipementsRequises;
    }

    public String getTypeSalleRequise() {
        return typeSalleRequise;
    }

    public void setTypeSalleRequise(String typeSalleRequise) {
        this.typeSalleRequise = typeSalleRequise;
    }

    public Integer getCapaciteMinimale() {
        return capaciteMinimale;
    }

    public void setCapaciteMinimale(Integer capaciteMinimale) {
        this.capaciteMinimale = capaciteMinimale;
    }

    public List<DayOfWeek> getJoursDisponibles() {
        return joursDisponibles;
    }

    public void setJoursDisponibles(List<DayOfWeek> joursDisponibles) {
        this.joursDisponibles = joursDisponibles;
    }

    public LocalTime getHeureDebutMin() {
        return heureDebutMin;
    }

    public void setHeureDebutMin(LocalTime heureDebutMin) {
        this.heureDebutMin = heureDebutMin;
    }

    public LocalTime getHeureFinMax() {
        return heureFinMax;
    }

    public void setHeureFinMax(LocalTime heureFinMax) {
        this.heureFinMax = heureFinMax;
    }

    public Integer getPriorite() {
        return priorite;
    }

    public void setPriorite(Integer priorite) {
        this.priorite = priorite;
    }

    public Classe getClasse() {
        return classe;
    }

    public void setClasse(Classe classe) {
        this.classe = classe;
    }
}
