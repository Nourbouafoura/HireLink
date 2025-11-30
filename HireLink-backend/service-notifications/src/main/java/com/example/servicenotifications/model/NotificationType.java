package com.example.servicenotifications.model;

public enum NotificationType {
    // Pour les employeurs
    APPLICATION_SUBMITTED,    // Nouvelle candidature reçue
    APPLICATION_UPDATED,      // Candidature mise à jour

    // Pour les job seekers
    APPLICATION_STATUS_CHANGE, // Statut candidature changé
    NEW_JOB_OFFER,           // Nouvelle offre correspondante
    PROFILE_VIEWED,          // Profil consulté

    // Général
    MESSAGE_RECEIVED,        // Nouveau message
    SYSTEM_ALERT            // Alert système
}
