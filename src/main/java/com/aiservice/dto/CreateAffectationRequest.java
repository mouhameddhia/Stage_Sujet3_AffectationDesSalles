package com.aiservice.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import java.time.LocalDate;

public class CreateAffectationRequest {
    
    @NotNull(message = "L'ID de la classe est obligatoire")
    private Long classeId;
    
    // Optional unless typeAffectation = COURS (validated in controller)
    private Long matiereId;
    
    @NotNull(message = "L'ID de l'horaire est obligatoire")
    private Long horaireId;
    
    private Long salleId; // Optionnel
    
    private LocalDate date; // Optionnel
    
    @Pattern(regexp = "^(PENDING|APPROVED|REJECTED)$", 
             message = "Le statut doit être: PENDING, APPROVED ou REJECTED")
    private String status = "PENDING";
    
    private Boolean estReunion = false;
    
    private Double scoreOptimisation;
    
    // Support all activity types: COURS, REUNION, EXAMEN, HACKATHON, ATELIER, FORMATION, etc.
    private String typeAffectation = "COURS";

    private Long idUser; // ID de l'utilisateur qui crée l'affectation

    // Constructors
    public CreateAffectationRequest() {}

    public CreateAffectationRequest(Long classeId, Long matiereId, Long horaireId) {
        this.classeId = classeId;
        this.matiereId = matiereId;
        this.horaireId = horaireId;
    }

    // Getters and Setters
    public Long getClasseId() {
        return classeId;
    }

    public void setClasseId(Long classeId) {
        this.classeId = classeId;
    }

    public Long getMatiereId() {
        return matiereId;
    }

    public void setMatiereId(Long matiereId) {
        this.matiereId = matiereId;
    }

    public Long getHoraireId() {
        return horaireId;
    }

    public void setHoraireId(Long horaireId) {
        this.horaireId = horaireId;
    }

    public Long getSalleId() {
        return salleId;
    }

    public void setSalleId(Long salleId) {
        this.salleId = salleId;
    }

    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Boolean getEstReunion() {
        return estReunion;
    }

    public void setEstReunion(Boolean estReunion) {
        this.estReunion = estReunion;
    }

    public Double getScoreOptimisation() {
        return scoreOptimisation;
    }

    public void setScoreOptimisation(Double scoreOptimisation) {
        this.scoreOptimisation = scoreOptimisation;
    }

    public String getTypeAffectation() {
        return typeAffectation;
    }

    public void setTypeAffectation(String typeAffectation) {
        this.typeAffectation = typeAffectation;
    }

    public Long getIdUser() {
        return idUser;
    }

    public void setIdUser(Long idUser) {
        this.idUser = idUser;
    }
    
    @Override
    public String toString() {
        return "CreateAffectationRequest{" +
                "classeId=" + classeId +
                ", matiereId=" + matiereId +
                ", horaireId=" + horaireId +
                ", salleId=" + salleId +
                ", date=" + date +
                ", status='" + status + '\'' +
                ", estReunion=" + estReunion +
                ", scoreOptimisation=" + scoreOptimisation +
                ", typeAffectation='" + typeAffectation + '\'' +
                '}';
    }
}


