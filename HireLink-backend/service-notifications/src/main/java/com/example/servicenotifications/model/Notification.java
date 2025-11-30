package com.example.servicenotifications.model;


import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.Date;

@Document(collection = "notifications")
@Data
public class Notification {
    @Id
    private String id;
    private String userId;
    private String userEmail;
    private String title;
    private String message;
    private NotificationType type;
    private boolean read = false;
    private Date createdAt;
    private String relatedEntityId; // jobOfferId, applicationId, etc.
    private String senderId;

    public Notification() {
        this.createdAt = new Date();
    }
}


