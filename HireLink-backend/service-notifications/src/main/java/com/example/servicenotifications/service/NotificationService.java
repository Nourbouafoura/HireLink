package com.example.servicenotifications.service;

import com.example.servicenotifications.model.Notification;
import com.example.servicenotifications.model.NotificationType;
import com.example.servicenotifications.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    // Méthode générique pour créer des notifications
    public Notification createNotification(String userId, String userEmail,
                                           String title, String message,
                                           String type, String relatedEntityId) {
        Notification notification = new Notification();
        notification.setUserId(userId);
        notification.setUserEmail(userEmail);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setType(NotificationType.valueOf(type));
        notification.setRelatedEntityId(relatedEntityId);

        return notificationRepository.save(notification);
    }

    // Méthodes spécifiques
    public Notification notifyNewApplication(String employerUserId, String employerEmail,
                                             String jobSeekerName, String jobTitle, String applicationId) {
        String title = "Nouvelle candidature reçue";
        String message = jobSeekerName + " a postulé à votre offre \"" + jobTitle + "\"";

        return createNotification(employerUserId, employerEmail, title, message,
                "APPLICATION_SUBMITTED", applicationId);
    }

    public Notification notifyApplicationStatusChange(String jobSeekerUserId, String jobSeekerEmail,
                                                      String jobTitle, String newStatus, String applicationId) {
        String title = "Statut de candidature mis à jour";
        String message = "Votre candidature pour \"" + jobTitle + "\" est maintenant \"" + newStatus + "\"";

        return createNotification(jobSeekerUserId, jobSeekerEmail, title, message,
                "APPLICATION_STATUS_CHANGE", applicationId);
    }

    // Autres méthodes inchangées...
    public List<Notification> getUserNotifications(String userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public List<Notification> getUserNotificationsByEmail(String userEmail) {
        return notificationRepository.findByUserEmailOrderByCreatedAtDesc(userEmail);
    }

    public List<Notification> getUnreadNotifications(String userId) {
        return notificationRepository.findByUserIdAndReadFalseOrderByCreatedAtDesc(userId);
    }

    public Notification markAsRead(String notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found"));
        notification.setRead(true);
        return notificationRepository.save(notification);
    }

    public void markAllAsRead(String userId) {
        List<Notification> unreadNotifications = getUnreadNotifications(userId);
        unreadNotifications.forEach(notification -> notification.setRead(true));
        notificationRepository.saveAll(unreadNotifications);
    }

    public long getUnreadCount(String userId) {
        return notificationRepository.countByUserIdAndReadFalse(userId);
    }
}