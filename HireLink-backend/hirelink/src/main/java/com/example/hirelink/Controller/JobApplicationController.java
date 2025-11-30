// JobApplicationController.java - VERSION CORRIGÉE
package com.example.hirelink.Controller;

import com.example.hirelink.Model.JobApplication;
import com.example.hirelink.Model.User;
import com.example.hirelink.Service.JobApplicationService;
import com.example.hirelink.Service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/job-applications")
public class JobApplicationController {

    @Autowired
    private JobApplicationService applicationService;

    @Autowired
    private UserService userService;

    // Postuler à une offre - VERSION CORRIGÉE
    @PostMapping("/apply")
    public ResponseEntity<?> applyToJob(@RequestBody Map<String, Object> applicationData) {
        try {
            String jobOfferId = (String) applicationData.get("jobOfferId");
            String jobSeekerId = (String) applicationData.get("jobSeekerId");

            System.out.println("📥 Candidature reçue - JobSeekerId: " + jobSeekerId);

            // Si jobSeekerId est un email, trouver l'utilisateur par email
            Optional<User> userOpt;
            if (jobSeekerId.contains("@")) {
                userOpt = userService.getUserByEmail(jobSeekerId);
            } else {
                userOpt = userService.getUser(jobSeekerId);
            }

            if (userOpt.isEmpty()) {
                Map<String, String> error = new HashMap<>();
                error.put("error", "User not found with identifier: " + jobSeekerId);
                return ResponseEntity.badRequest().body(error);
            }

            User user = userOpt.get();
            System.out.println("✅ Utilisateur trouvé: " + user.getName() + " (" + user.getEmail() + ")");

            // Utiliser le service principal pour créer la candidature
            JobApplication application = applicationService.applyToJob(jobOfferId);

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Application submitted successfully");
            response.put("application", application);
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            System.out.println("❌ Erreur lors de la candidature: " + e.getMessage());
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to apply: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Récupérer les candidatures d'un employeur
    @GetMapping("/employer/applications")
    public ResponseEntity<List<JobApplication>> getEmployerApplications() {
        try {
            List<JobApplication> applications = applicationService.getEmployerApplications();
            return ResponseEntity.ok(applications);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(null);
        }
    }

    // Récupérer les candidatures d'un job seeker
    @GetMapping("/my-applications")
    public ResponseEntity<List<JobApplication>> getJobSeekerApplications() {
        try {
            List<JobApplication> applications = applicationService.getJobSeekerApplications();
            return ResponseEntity.ok(applications);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(null);
        }
    }

    // Récupérer les candidatures pour une offre spécifique
    @GetMapping("/job/{jobOfferId}")
    public ResponseEntity<List<JobApplication>> getApplicationsForJob(@PathVariable String jobOfferId) {
        try {
            List<JobApplication> applications = applicationService.getApplicationsForJob(jobOfferId);
            return ResponseEntity.ok(applications);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(null);
        }
    }

    // Compter les candidatures pour une offre
    @GetMapping("/job/{jobOfferId}/count")
    public ResponseEntity<Integer> getApplicationCountForJob(@PathVariable String jobOfferId) {
        try {
            int count = applicationService.getApplicationCountForJob(jobOfferId);
            return ResponseEntity.ok(count);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(0);
        }
    }

    // Mettre à jour le statut d'une candidature
    @PutMapping("/{applicationId}/status")
    public ResponseEntity<?> updateApplicationStatus(
            @PathVariable String applicationId,
            @RequestBody Map<String, String> request) {

        try {
            String newStatus = request.get("status");
            JobApplication updatedApplication = applicationService.updateApplicationStatus(applicationId, newStatus);

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Application status updated successfully");
            response.put("application", updatedApplication);
            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}