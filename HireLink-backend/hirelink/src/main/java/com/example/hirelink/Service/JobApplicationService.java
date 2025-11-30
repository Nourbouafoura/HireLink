// JobApplicationService.java
package com.example.hirelink.Service;
// JobApplicationService.java - VERSION CORRIGÉE

import com.example.hirelink.Model.*;
import com.example.hirelink.Repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class JobApplicationService {
    @Autowired
    private NotificationClientService notificationClientService;

    @Autowired
    private JobApplicationRepository applicationRepository;

    @Autowired
    private JobOfferRepository jobOfferRepository;

    @Autowired
    private UserRepository userRepository;

    // Postuler à une offre - VERSION SIMPLIFIÉE
    public JobApplication applyToJob(String jobOfferId) {
        // Récupérer le job seeker connecté
        String currentJobSeekerEmail = getCurrentJobSeekerEmail();
        Optional<User> jobSeekerOpt = userRepository.findByEmail(currentJobSeekerEmail);

        if (jobSeekerOpt.isEmpty()) {
            throw new RuntimeException("Job seeker not found with email: " + currentJobSeekerEmail);
        }

        User jobSeeker = jobSeekerOpt.get();

        // Vérifier si l'offre existe et est active
        Optional<JobOffer> jobOfferOpt = jobOfferRepository.findById(jobOfferId);
        if (jobOfferOpt.isEmpty()) {
            throw new RuntimeException("Job offer not found");
        }

        JobOffer jobOffer = jobOfferOpt.get();

        if (!jobOffer.isActive()) {
            throw new RuntimeException("This job offer is no longer active");
        }

        // Vérifier si déjà postulé
        if (applicationRepository.existsByJobOfferIdAndJobSeekerId(jobOfferId, jobSeeker.getId())) {
            throw new RuntimeException("You have already applied to this job offer");
        }

        // Créer la candidature
        JobApplication application = new JobApplication();
        application.setJobOfferId(jobOfferId);
        application.setJobSeekerId(jobSeeker.getId());
        application.setJobSeekerName(jobSeeker.getName());
        application.setJobSeekerEmail(jobSeeker.getEmail());
        application.setJobTitle(jobOffer.getTitle());

        // Récupérer le nom de l'entreprise
        Optional<User> employerOpt = userRepository.findById(jobOffer.getEmployerId());
        if (employerOpt.isPresent()) {
            User employer = employerOpt.get();
            if (employer.getEmployerProfile() != null) {
                application.setCompanyName(employer.getEmployerProfile().getCompanyName());
            }
        }

        // Informations du profil job seeker
        if (jobSeeker.getJobSeekerProfile() != null) {
            application.setCvUrl(jobSeeker.getJobSeekerProfile().getCvUrl());
            application.setSkills(jobSeeker.getJobSeekerProfile().getSkills());
            application.setExperience(jobSeeker.getJobSeekerProfile().getExperience());
        }

        // Sauvegarder la candidature
        JobApplication savedApplication = applicationRepository.save(application);

        // 🔔 NOTIFIER L'EMPLOYEUR via le Gateway
        try {
            // Récupérer les infos de l'employeur pour la notification
            Optional<User> employerUserOpt = userRepository.findById(jobOffer.getEmployerId());
            if (employerUserOpt.isPresent()) {
                User employerUser = employerUserOpt.get();
                notificationClientService.notifyNewApplication(
                        jobOffer.getEmployerId(),      // employerUserId
                        employerUser.getEmail(),       // employerEmail
                        jobSeeker.getName(),           // jobSeekerName
                        jobOffer.getTitle(),           // jobTitle
                        savedApplication.getId()       // applicationId
                );
                System.out.println("✅ Notification sent to employer: " + employerUser.getEmail());
            }
        } catch (Exception e) {
            // Ne pas bloquer le processus si la notification échoue
            System.out.println("❌ Notification failed but application saved: " + e.getMessage());
        }

        return savedApplication;
    }

    // Récupérer les candidatures d'un employeur
    public List<JobApplication> getEmployerApplications() {
        String currentEmployerEmail = getCurrentEmployerEmail();
        Optional<User> employerOpt = userRepository.findByEmail(currentEmployerEmail);

        if (employerOpt.isEmpty()) {
            throw new RuntimeException("Employer not found");
        }

        String currentEmployerId = employerOpt.get().getId();

        // Récupérer toutes les offres de cet employeur
        List<JobOffer> employerOffers = jobOfferRepository.findByEmployerId(currentEmployerId);
        List<String> jobOfferIds = employerOffers.stream()
                .map(JobOffer::getId)
                .toList();

        // Récupérer toutes les candidatures pour ces offres
        return applicationRepository.findByJobOfferIdIn(jobOfferIds);
    }

    // Récupérer les candidatures d'un job seeker
    public List<JobApplication> getJobSeekerApplications() {
        String currentJobSeekerEmail = getCurrentJobSeekerEmail();
        Optional<User> jobSeekerOpt = userRepository.findByEmail(currentJobSeekerEmail);

        if (jobSeekerOpt.isEmpty()) {
            throw new RuntimeException("Job seeker not found");
        }

        String currentJobSeekerId = jobSeekerOpt.get().getId();
        return applicationRepository.findByJobSeekerId(currentJobSeekerId);
    }

    // Récupérer les candidatures pour une offre spécifique
    public List<JobApplication> getApplicationsForJob(String jobOfferId) {
        // Vérifier que l'offre appartient à l'employeur connecté
        String currentEmployerEmail = getCurrentEmployerEmail();
        Optional<User> employerOpt = userRepository.findByEmail(currentEmployerEmail);

        if (employerOpt.isEmpty()) {
            throw new RuntimeException("Employer not found");
        }

        String currentEmployerId = employerOpt.get().getId();

        Optional<JobOffer> jobOfferOpt = jobOfferRepository.findById(jobOfferId);
        if (jobOfferOpt.isEmpty()) {
            throw new RuntimeException("Job offer not found");
        }

        JobOffer jobOffer = jobOfferOpt.get();

        if (!jobOffer.getEmployerId().equals(currentEmployerId)) {
            throw new RuntimeException("Unauthorized: You can only view applications for your own job offers");
        }

        return applicationRepository.findByJobOfferId(jobOfferId);
    }

    // Compter le nombre de candidatures pour une offre
    public int getApplicationCountForJob(String jobOfferId) {
        return applicationRepository.countByJobOfferId(jobOfferId);
    }

    // Méthodes utilitaires pour récupérer l'utilisateur connecté
    private String getCurrentJobSeekerEmail() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return authentication.getName();
    }

    private String getCurrentEmployerEmail() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return authentication.getName();
    }

    // Mettre à jour le statut d'une candidature
    public JobApplication updateApplicationStatus(String applicationId, String newStatus) {
        // Valider le statut
        List<String> validStatuses = List.of("pending", "reviewed", "accepted", "rejected");
        if (!validStatuses.contains(newStatus)) {
            throw new RuntimeException("Invalid status. Must be one of: pending, reviewed, accepted, rejected");
        }

        // Récupérer la candidature
        Optional<JobApplication> applicationOpt = applicationRepository.findById(applicationId);
        if (applicationOpt.isEmpty()) {
            throw new RuntimeException("Application not found");
        }

        JobApplication application = applicationOpt.get();

        // Vérifier que l'employeur est autorisé à modifier cette candidature
        String currentEmployerEmail = getCurrentEmployerEmail();
        Optional<User> employerOpt = userRepository.findByEmail(currentEmployerEmail);

        if (employerOpt.isEmpty()) {
            throw new RuntimeException("Employer not found");
        }

        String currentEmployerId = employerOpt.get().getId();

        Optional<JobOffer> jobOfferOpt = jobOfferRepository.findById(application.getJobOfferId());
        if (jobOfferOpt.isEmpty()) {
            throw new RuntimeException("Job offer not found");
        }

        JobOffer jobOffer = jobOfferOpt.get();

        if (!jobOffer.getEmployerId().equals(currentEmployerId)) {
            throw new RuntimeException("Unauthorized: You can only update status for applications to your own job offers");
        }

        // Sauvegarder l'ancien statut pour le log
        String oldStatus = application.getStatus();

        // Mettre à jour le statut
        application.setStatus(newStatus);
        JobApplication updatedApplication = applicationRepository.save(application);

        // 🔔 NOTIFIER LE JOB SEEKER du changement de statut via le Gateway
        try {
            notificationClientService.notifyApplicationStatusChange(
                    application.getJobSeekerId(),      // jobSeekerUserId
                    application.getJobSeekerEmail(),   // jobSeekerEmail
                    application.getJobTitle(),         // jobTitle
                    newStatus,                         // newStatus
                    applicationId                      // applicationId
            );
            System.out.println("✅ Status change notification sent to: " + application.getJobSeekerEmail());
            System.out.println("📊 Status changed from '" + oldStatus + "' to '" + newStatus + "'");
        } catch (Exception e) {
            // Ne pas bloquer le processus si la notification échoue
            System.out.println("❌ Status change notification failed: " + e.getMessage());
        }

        return updatedApplication;
    }
}