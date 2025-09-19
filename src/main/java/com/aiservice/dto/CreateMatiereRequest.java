package com.aiservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

public class CreateMatiereRequest {
    
    @NotBlank(message = "Le nom de la matière est obligatoire")
    @Size(max = 100, message = "Le nom ne peut pas dépasser 100 caractères")
    private String nom;
    
    @NotBlank(message = "Le code de la matière est obligatoire")
    @Size(max = 20, message = "Le code ne peut pas dépasser 20 caractères")
    private String code;
    
    @NotNull(message = "La durée en minutes est obligatoire")
    @Min(value = 1, message = "La durée doit être supérieure à 0")
    private Integer dureeMinutes;
    
    @Size(max = 20, message = "Le type ne peut pas dépasser 20 caractères")
    private String type;
    
    @Size(max = 50, message = "Le niveau ne peut pas dépasser 50 caractères")
    private String niveau;
    
    @Min(value = 1, message = "La capacité doit être supérieure à 0")
    private Integer capacite;
    
    @Size(max = 100, message = "Le nom du professeur ne peut pas dépasser 100 caractères")
    private String professeur;
    
    @Size(max = 50, message = "Le type de salle requise ne peut pas dépasser 50 caractères")
    private String typeSalleRequise;
    
    @Min(value = 1, message = "La capacité minimale doit être supérieure à 0")
    private Integer capaciteMinimale;
    
    @Min(value = 1, message = "La priorité doit être supérieure à 0")
    private Integer priorite;
    
    // La classe est optionnelle lors de la création
    private Long classeId;

    // Constructors
    public CreateMatiereRequest() {}

    public CreateMatiereRequest(String nom, String code, Integer dureeMinutes, String professeur) {
        this.nom = nom;
        this.code = code;
        this.dureeMinutes = dureeMinutes;
        this.professeur = professeur;
    }

    // Getters and Setters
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

    public Integer getPriorite() {
        return priorite;
    }

    public void setPriorite(Integer priorite) {
        this.priorite = priorite;
    }

    public Long getClasseId() {
        return classeId;
    }

    public void setClasseId(Long classeId) {
        this.classeId = classeId;
    }
}
