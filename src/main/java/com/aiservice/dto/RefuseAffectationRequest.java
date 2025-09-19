package com.aiservice.dto;

public class RefuseAffectationRequest {
    private Long approverId; // optional placeholder
    private String reason; // required logically but keep optional for now

    public Long getApproverId() {
        return approverId;
    }

    public void setApproverId(Long approverId) {
        this.approverId = approverId;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }
}


