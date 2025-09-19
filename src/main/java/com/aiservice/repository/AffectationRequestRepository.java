package com.aiservice.repository;

import com.aiservice.model.AffectationRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AffectationRequestRepository extends JpaRepository<AffectationRequest, Long> {
}


