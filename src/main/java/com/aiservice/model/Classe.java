package com.aiservice.model;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "classes")
@JsonIgnoreProperties(value = {"hibernateLazyInitializer", "handler"}, ignoreUnknown = true)
public class Classe {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "nom", nullable = false, length = 100)
    private String nom;
    
    @Column(name = "niveau", nullable = false, length = 10)
    private String niveau;
    
    @Column(name = "nombre_etudiants", nullable = false)
    private Integer nombreEtudiants;

    // Constructors
    public Classe() {}

    public Classe(String nom, String niveau, Integer nombreEtudiants) {
        this.nom = nom;
        this.niveau = niveau;
        this.nombreEtudiants = nombreEtudiants;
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

    public String getNiveau() {
        return niveau;
    }

    public void setNiveau(String niveau) {
        this.niveau = niveau;
    }

    public Integer getNombreEtudiants() {
        return nombreEtudiants;
    }

    public void setNombreEtudiants(Integer nombreEtudiants) {
        this.nombreEtudiants = nombreEtudiants;
    }

    @Override
    public String toString() {
        return "Classe{" +
                "id=" + id +
                ", nom='" + nom + '\'' +
                ", niveau='" + niveau + '\'' +
                ", nombreEtudiants=" + nombreEtudiants +
                '}';
    }
}
