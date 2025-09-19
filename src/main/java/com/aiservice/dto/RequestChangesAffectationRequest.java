package com.aiservice.dto;

public class RequestChangesAffectationRequest {
    private Long approverId; // optional placeholder
    private String comments; // optional

    public Long getApproverId() {
        return approverId;
    }

    public void setApproverId(Long approverId) {
        this.approverId = approverId;
    }

    public String getComments() {
        return comments;
    }

    public void setComments(String comments) {
        this.comments = comments;
    }
}


