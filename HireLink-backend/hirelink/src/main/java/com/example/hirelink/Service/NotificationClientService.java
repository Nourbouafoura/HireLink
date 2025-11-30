package com.example.hirelink.Service;


import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.ResponseEntity;

@Service
public class NotificationClientService {

    private final RestTemplate restTemplate;

    public NotificationClientService() {
        this.restTemplate = new RestTemplate();
    }

    public void notifyNewApplication(String employerUserId, String employerEmail,
                                     String jobSeekerName, String jobTitle, String applicationId) {
        try {
            String url = "http://localhost:8080/api/notifications/application-submitted" +
                    "?employerUserId=" + employerUserId +
                    "&employerEmail=" + employerEmail +
                    "&jobSeekerName=" + jobSeekerName +
                    "&jobTitle=" + jobTitle +
                    "&applicationId=" + applicationId;

            ResponseEntity<String> response = restTemplate.postForEntity(url, null, String.class);

            if (response.getStatusCode().is2xxSuccessful()) {
                System.out.println("✅ Notification sent successfully");
            }

        } catch (Exception e) {
            System.out.println("❌ Failed to send notification: " + e.getMessage());
        }
    }

    public void notifyApplicationStatusChange(String jobSeekerUserId, String jobSeekerEmail,
                                              String jobTitle, String newStatus, String applicationId) {
        try {
            String url = "http://localhost:8080/api/notifications/application-status-changed" +
                    "?jobSeekerUserId=" + jobSeekerUserId +
                    "&jobSeekerEmail=" + jobSeekerEmail +
                    "&jobTitle=" + jobTitle +
                    "&newStatus=" + newStatus +
                    "&applicationId=" + applicationId;

            ResponseEntity<String> response = restTemplate.postForEntity(url, null, String.class);

            if (response.getStatusCode().is2xxSuccessful()) {
                System.out.println("✅ Status change notification sent successfully");
            }

        } catch (Exception e) {
            System.out.println("❌ Failed to send status change notification: " + e.getMessage());
        }
    }
}