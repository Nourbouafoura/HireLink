package com.example.servicenotifications.dto;


import lombok.Data;
import jakarta.validation.constraints.NotBlank;

@Data
public class CreateNotificationRequest {
    @NotBlank
    private String userId;

    @NotBlank
    private String userEmail;

    @NotBlank
    private String title;

    @NotBlank
    private String message;

    @NotBlank
    private String type;

    private String relatedEntityId;
    private String senderId;
}
