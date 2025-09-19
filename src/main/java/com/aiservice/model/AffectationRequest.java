package com.aiservice.model;

import jakarta.persistence.*;
import java.time.OffsetDateTime;
import java.time.LocalDate;

@Entity
@Table(name = "affectation_requests")
public class AffectationRequest {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "classe_id", nullable = false)
    private Classe classe;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "horaire_id", nullable = false)
    private Horaire horaire;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "salle_id", referencedColumnName = "idSalle")
    private Salle salle;

    @Column(name = "date")
    private LocalDate date;

    @Column(name = "status", length = 20)
    private String status = "PENDING";

    @Column(name = "est_reunion")
    private Boolean estReunion = false;

    @Column(name = "type_affectation", length = 50)
    private String typeAffectation = "COURS";

    @Column(name = "title", length = 200)
    private String title;

    @Column(name = "notes", length = 1000)
    private String notes;

    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt = OffsetDateTime.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Classe getClasse() { return classe; }
    public void setClasse(Classe classe) { this.classe = classe; }
    public Horaire getHoraire() { return horaire; }
    public void setHoraire(Horaire horaire) { this.horaire = horaire; }
    public Salle getSalle() { return salle; }
    public void setSalle(Salle salle) { this.salle = salle; }
    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Boolean getEstReunion() { return estReunion; }
    public void setEstReunion(Boolean estReunion) { this.estReunion = estReunion; }
    public String getTypeAffectation() { return typeAffectation; }
    public void setTypeAffectation(String typeAffectation) { this.typeAffectation = typeAffectation; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(OffsetDateTime createdAt) { this.createdAt = createdAt; }
}


