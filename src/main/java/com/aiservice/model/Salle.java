package com.aiservice.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "salle")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Salle {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "idSalle")
    private Long id;

    @NotBlank(message = "Le nom de la salle est requis")
    @Column(name = "nom", nullable = false)
    private String nom;
    
    @NotNull(message = "La capacité est requise")
    @Positive(message = "La capacité doit être un entier positif")
    @Column(name = "capacite", nullable = false)
    private Integer capacite;
    
    @NotBlank(message = "Le type de salle est requis")
    @Column(name = "type", nullable = false)
    private String type;
    
    @Column(name = "idetage")
    private Long idetage;

    public Salle() {}

    public Salle(String nom, Integer capacite, String type, Long idetage) {
        this.nom = nom;
        this.capacite = capacite;
        this.type = type;
        this.idetage = idetage;
    }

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

    public Integer getCapacite() {
        return capacite;
    }

    public void setCapacite(Integer capacite) {
        this.capacite = capacite;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }
    
    public Long getIdetage() {
        return idetage;
    }
    
    public void setIdetage(Long idetage) {
        this.idetage = idetage;
    }
    
    // Helper methods for hierarchical access
    public String getBlocNom() {
        // For now, return a default value. You can implement this based on your needs
        return "Bloc Principal";
    }
    
    public String getEtageNumero() {
        // For now, return a default value. You can implement this based on your needs
        return idetage != null ? idetage.toString() : "Non assigné";
    }
}
