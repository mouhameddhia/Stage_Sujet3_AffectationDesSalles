package com.aiservice.model;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.LocalDate;
import com.aiservice.model.Salle;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonFormat;

@Entity
@Table(name = "affectations")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Affectation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "classe_id")
    private Classe classe;
    
    @ManyToOne
    @JoinColumn(name = "matiere_id")
    private Matiere matiere;
    
    // Expose FK as read-only scalar for JSON consumers
    @Column(name = "matiere_id", insertable = false, updatable = false)
    @JsonProperty("matiere_id")
    private Long matiereId;
    
    @ManyToOne
    @JoinColumn(name = "horaire_id")
    private Horaire horaire;
    
    @ManyToOne
    @JoinColumn(name = "salle_id", referencedColumnName = "idSalle")
    private Salle salle;
    
    @Column(name = "salle_id", insertable = false, updatable = false)
    private Long salleId;
    
    @Column(name = "date")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate date;
    
    @Column(name = "status", length = 20)
    private String status = "PENDING"; // PENDING, APPROVED, REJECTED
    
    @Column(name = "est_reunion")
    private Boolean estReunion = false;
    
    @Column(name = "score_optimisation")
    private Double scoreOptimisation;
    
    @Column(name = "type_affectation", length = 50)
    private String typeAffectation = "COURS"; // COURS, REUNION, EXAMEN

    @Column(name = "approver_id")
    private Long approverId;

    @Column(name = "approved_at")
    private java.time.LocalDateTime approvedAt;

    @Column(name = "rejected_at")
    private java.time.LocalDateTime rejectedAt;

    @Column(name = "rejection_reason", length = 500)
    private String rejectionReason;

    @Column(name = "idUser")
    private Long idUser;

    // Constructors
    public Affectation() {}

    public Affectation(Classe classe, Matiere matiere, Horaire horaire, Salle salle) {
        this.classe = classe;
        this.matiere = matiere;
        this.horaire = horaire;
        this.salle = salle;
        this.status = "PENDING";
        this.estReunion = false;
        this.typeAffectation = "COURS";
    }
    
    public Affectation(Classe classe, Matiere matiere, Horaire horaire, Salle salle, LocalDate date) {
        this.classe = classe;
        this.matiere = matiere;
        this.horaire = horaire;
        this.salle = salle;
        this.date = date;
        this.status = "PENDING";
        this.estReunion = false;
        this.typeAffectation = "COURS";
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Classe getClasse() {
        return classe;
    }

    public void setClasse(Classe classe) {
        this.classe = classe;
    }

    public Matiere getMatiere() {
        return matiere;
    }

    public void setMatiere(Matiere matiere) {
        this.matiere = matiere;
    }

    public Long getMatiereId() {
        return matiereId;
    }

    public void setMatiereId(Long matiereId) {
        this.matiereId = matiereId;
    }

    public Horaire getHoraire() {
        return horaire;
    }

    public void setHoraire(Horaire horaire) {
        this.horaire = horaire;
    }

    public Salle getSalle() {
        return salle;
    }

    public void setSalle(Salle salle) {
        this.salle = salle;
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
        return status != null ? status : "PENDING";
    }

    public void setStatus(String status) {
        this.status = status;
    }
    
    public Boolean getEstReunion() {
        return estReunion != null ? estReunion : false;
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
        return typeAffectation != null ? typeAffectation : "COURS";
    }

    public void setTypeAffectation(String typeAffectation) {
        this.typeAffectation = typeAffectation;
    }

    public Long getApproverId() {
        return approverId;
    }

    public void setApproverId(Long approverId) {
        this.approverId = approverId;
    }

    public java.time.LocalDateTime getApprovedAt() {
        return approvedAt;
    }

    public void setApprovedAt(java.time.LocalDateTime approvedAt) {
        this.approvedAt = approvedAt;
    }

    public java.time.LocalDateTime getRejectedAt() {
        return rejectedAt;
    }

    public void setRejectedAt(java.time.LocalDateTime rejectedAt) {
        this.rejectedAt = rejectedAt;
    }

    public String getRejectionReason() {
        return rejectionReason;
    }

    public void setRejectionReason(String rejectionReason) {
        this.rejectionReason = rejectionReason;
    }

    public Long getIdUser() {
        return idUser;
    }

    public void setIdUser(Long idUser) {
        this.idUser = idUser;
    }

    // Méthodes utilitaires
    public boolean chevauche(Affectation autre) {
        return this.horaire.chevauche(autre.horaire);
    }

    public String getDescription() {
        if (getEstReunion()) {
            return String.format("Réunion - %s (%s)", 
                salle != null ? salle.getNom() : "Salle non définie", 
                horaire != null ? horaire.getJourSemaine() : "Horaire non défini");
        } else {
            return String.format("%s - %s - %s (%s)", 
                classe != null ? classe.getNom() : "Classe non définie", 
                matiere != null ? matiere.getNom() : "Matière non définie", 
                salle != null ? salle.getNom() : "Salle non définie", 
                horaire != null ? horaire.getJourSemaine() : "Horaire non défini");
        }
    }

    /**
     * Retourne le nom d'affichage de l'activité
     * Utilise le typeAffectation comme nom principal
     */
    public String getDisplayName() {
        if (typeAffectation != null && !typeAffectation.isEmpty()) {
            return typeAffectation;
        }
        if (matiere != null && matiere.getNom() != null) {
            return matiere.getNom();
        }
        return "Activité";
    }
}

