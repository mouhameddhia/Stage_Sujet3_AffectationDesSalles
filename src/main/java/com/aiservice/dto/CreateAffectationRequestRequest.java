package com.aiservice.dto;

import java.time.LocalDate;

public class CreateAffectationRequestRequest {
    public Long classeId;
    public Long matiereId; // Add this field
    public Long horaireId;
    public Long salleId; // optional
    public LocalDate date; // optional
    public String status = "PENDING";
    public Boolean estReunion;
    public String typeAffectation; // COURS | REUNION | EXAMEN
    public String title;
    public String notes;
    public Long idUser; // ID de l'utilisateur qui crée la demande
}


