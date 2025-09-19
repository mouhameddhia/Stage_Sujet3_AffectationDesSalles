package com.aiservice.service;

import com.aiservice.dto.SmartRecommendationRequest;
import com.aiservice.dto.SmartRecommendationResponse;
import com.aiservice.model.Salle;

import java.util.List;

public interface GeminiApiService {
    
    /**
     * Generate smart room recommendations using AI
     */
    SmartRecommendationResponse generateSmartRecommendations(
        SmartRecommendationRequest request, 
        List<Salle> availableRooms
    );
    
    /**
     * Analyze conflict and suggest alternatives
     */
    SmartRecommendationResponse resolveConflict(
        SmartRecommendationRequest request,
        List<Salle> alternativeRooms,
        String conflictDescription
    );
    
    /**
     * Get AI-powered form suggestions
     */
    String getFormSuggestions(String userInput, String context);
    
    /**
     * Generate content using Gemini API
     */
    String generateContent(String prompt);
}
