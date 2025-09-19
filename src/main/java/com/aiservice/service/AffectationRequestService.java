package com.aiservice.service;

import com.aiservice.dto.CreateAffectationRequestRequest;
import com.aiservice.model.AffectationRequest;

public interface AffectationRequestService {
    AffectationRequest create(CreateAffectationRequestRequest request);
    java.util.List<AffectationRequest> listAll();
    java.util.Optional<AffectationRequest> getById(Long id);
    AffectationRequest approve(Long id, Long assignedSalleId);
    AffectationRequest refuse(Long id, String reason);
    java.util.List<AffectationRequest> getByRequesterId(Long requesterId);
}


