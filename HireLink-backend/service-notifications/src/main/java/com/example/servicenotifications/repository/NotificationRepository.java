package com.example.servicenotifications.repository;

import com.example.servicenotifications.model.Notification;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import java.util.List;

public interface NotificationRepository extends MongoRepository<Notification, String> {

    List<Notification> findByUserIdOrderByCreatedAtDesc(String userId);

    List<Notification> findByUserEmailOrderByCreatedAtDesc(String userEmail);

    List<Notification> findByUserIdAndReadFalseOrderByCreatedAtDesc(String userId);

    // CORRECTION : Utiliser @Query pour count
    @Query(value = "{ 'userId': ?0, 'read': false }", count = true)
    long countByUserIdAndReadFalse(String userId);

    List<Notification> findByTypeAndReadFalse(String type);

    void deleteByUserId(String userId);
}