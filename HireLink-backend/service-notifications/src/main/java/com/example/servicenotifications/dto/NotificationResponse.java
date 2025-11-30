package com.example.servicenotifications.dto;


import lombok.Data;

import java.util.Date;

@Data
public class NotificationResponse {
    private String id;
    private String userId;
    private String userEmail;
    private String title;
    private String message;
    private String type;
    private boolean read;
    private Date createdAt;
    private String relatedEntityId;
}