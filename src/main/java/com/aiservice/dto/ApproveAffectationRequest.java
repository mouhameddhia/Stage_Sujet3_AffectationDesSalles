package com.aiservice.dto;

public class ApproveAffectationRequest {
    private Long assignedSalleId; // optional
    private Long approverId; // optional placeholder
    private String notes; // optional

    public Long getAssignedSalleId() {
        return assignedSalleId;
    }

    public void setAssignedSalleId(Long assignedSalleId) {
        this.assignedSalleId = assignedSalleId;
    }

    public Long getApproverId() {
        return approverId;
    }

    public void setApproverId(Long approverId) {
        this.approverId = approverId;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}


