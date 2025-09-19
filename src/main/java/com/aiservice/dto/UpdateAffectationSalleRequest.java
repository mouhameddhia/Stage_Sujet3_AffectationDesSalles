package com.aiservice.dto;

import jakarta.validation.constraints.NotNull;

public class UpdateAffectationSalleRequest {
    @NotNull(message = "L'ID de la salle est obligatoire")
    private Long salleId;

    public UpdateAffectationSalleRequest() {}

    public UpdateAffectationSalleRequest(Long salleId) {
        this.salleId = salleId;
    }

    public Long getSalleId() {
        return salleId;
    }

    public void setSalleId(Long salleId) {
        this.salleId = salleId;
    }
}


