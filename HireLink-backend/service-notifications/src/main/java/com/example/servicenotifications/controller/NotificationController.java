package com.example.servicenotifications.controller;

import com.example.servicenotifications.model.Notification;
import com.example.servicenotifications.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = {"http://localhost:4200", "http://localhost:3000"})
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    // Créer une notification générique
    @PostMapping
    public ResponseEntity<Notification> createNotification(@RequestBody Map<String, String> request) {
        try {
            Notification notification = notificationService.createNotification(
                    request.get("userId"),
                    request.get("userEmail"),
                    request.get("title"),
                    request.get("message"),
                    request.get("type"),
                    request.get("relatedEntityId")
            );
            return ResponseEntity.ok(notification);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Notification pour nouvelle candidature
    @PostMapping("/application-submitted")
    public ResponseEntity<Notification> notifyApplicationSubmitted(
            @RequestParam String employerUserId,
            @RequestParam String employerEmail,
            @RequestParam String jobSeekerName,
            @RequestParam String jobTitle,
            @RequestParam String applicationId) {

        try {
            Notification notification = notificationService.notifyNewApplication(
                    employerUserId, employerEmail, jobSeekerName, jobTitle, applicationId
            );
            return ResponseEntity.ok(notification);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Notification pour changement de statut
    @PostMapping("/application-status-changed")
    public ResponseEntity<Notification> notifyApplicationStatusChanged(
            @RequestParam String jobSeekerUserId,
            @RequestParam String jobSeekerEmail,
            @RequestParam String jobTitle,
            @RequestParam String newStatus,
            @RequestParam String applicationId) {

        try {
            Notification notification = notificationService.notifyApplicationStatusChange(
                    jobSeekerUserId, jobSeekerEmail, jobTitle, newStatus, applicationId
            );
            return ResponseEntity.ok(notification);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Obtenir les notifications d'un utilisateur
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Notification>> getUserNotifications(@PathVariable String userId) {
        try {
            List<Notification> notifications = notificationService.getUserNotifications(userId);
            return ResponseEntity.ok(notifications);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Obtenir les notifications non lues
    @GetMapping("/user/{userId}/unread")
    public ResponseEntity<List<Notification>> getUnreadNotifications(@PathVariable String userId) {
        try {
            List<Notification> notifications = notificationService.getUnreadNotifications(userId);
            return ResponseEntity.ok(notifications);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Compter les notifications non lues
    @GetMapping("/user/{userId}/unread-count")
    public ResponseEntity<Map<String, Long>> getUnreadCount(@PathVariable String userId) {
        try {
            long count = notificationService.getUnreadCount(userId);
            return ResponseEntity.ok(Map.of("count", count));
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Marquer comme lu
    @PutMapping("/{notificationId}/read")
    public ResponseEntity<Notification> markAsRead(@PathVariable String notificationId) {
        try {
            Notification notification = notificationService.markAsRead(notificationId);
            return ResponseEntity.ok(notification);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    // Marquer toutes comme lues
    @PutMapping("/user/{userId}/read-all")
    public ResponseEntity<Void> markAllAsRead(@PathVariable String userId) {
        try {
            notificationService.markAllAsRead(userId);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
}