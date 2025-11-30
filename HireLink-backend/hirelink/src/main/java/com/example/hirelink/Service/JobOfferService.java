package com.example.hirelink.Service;

import com.example.hirelink.Model.JobApplication;
import com.example.hirelink.Model.JobOffer;
import com.example.hirelink.Model.User;
import com.example.hirelink.Repository.JobApplicationRepository;
import com.example.hirelink.Repository.JobOfferRepository;
import com.example.hirelink.Repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class JobOfferService {

    @Autowired
    private JobOfferRepository repository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JobApplicationRepository applicationRepository;

    public JobOffer create(JobOffer offer) {
        String currentEmployerId = getCurrentEmployerId();
        offer.setEmployerId(currentEmployerId);
        return repository.save(offer);
    }

    // Récupérer une offre par son ID avec vérification des permissions
    public JobOffer getJobOfferById(String id) {
        JobOffer offer = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Offer not found"));

        // Vérifier si l'utilisateur a le droit de voir cette offre
        checkOfferAccessPermission(offer);

        return offer;
    }

    // Mettre à jour une offre
    public JobOffer updateJobOffer(String id, JobOffer offerDetails) {
        String currentEmployerId = getCurrentEmployerId();
        JobOffer offer = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Offer not found"));

        // Vérifier que l'offre appartient à l'employeur connecté
        if (!offer.getEmployerId().equals(currentEmployerId)) {
            throw new RuntimeException("Unauthorized: You can only update your own offers");
        }

        // Mettre à jour les champs modifiables
        if (offerDetails.getTitle() != null) {
            offer.setTitle(offerDetails.getTitle());
        }
        if (offerDetails.getDescription() != null) {
            offer.setDescription(offerDetails.getDescription());
        }
        if (offerDetails.getSkills() != null) {
            offer.setSkills(offerDetails.getSkills());
        }
        if (offerDetails.getLocation() != null) {
            offer.setLocation(offerDetails.getLocation());
        }
        if (offerDetails.getSalary() > 0) {
            offer.setSalary(offerDetails.getSalary());
        }

        return repository.save(offer);
    }

    // Supprimer une offre
    public void deleteJobOffer(String id) {
        String currentEmployerId = getCurrentEmployerId();
        JobOffer offer = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Offer not found"));

        // Vérifier que l'offre appartient à l'employeur connecté
        if (!offer.getEmployerId().equals(currentEmployerId)) {
            throw new RuntimeException("Unauthorized: You can only delete your own offers");
        }

        // Vérifier s'il y a des candidatures avant de supprimer
        List<JobApplication> applications = applicationRepository.findByJobOfferId(id);
        if (!applications.isEmpty()) {
            throw new RuntimeException("Cannot delete offer with existing applications");
        }

        repository.delete(offer);
    }

    // Activer une offre
    public void activate(String id) {
        String currentEmployerId = getCurrentEmployerId();
        JobOffer offer = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Offer not found"));

        // Vérifier que l'offre appartient à l'employeur connecté
        if (!offer.getEmployerId().equals(currentEmployerId)) {
            throw new RuntimeException("Unauthorized: You can only activate your own offers");
        }

        offer.setActive(true);
        repository.save(offer);
    }

    public void deactivate(String id) {
        String currentEmployerId = getCurrentEmployerId();
        JobOffer offer = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Offer not found"));

        // Vérifier que l'offre appartient à l'employeur connecté
        if (!offer.getEmployerId().equals(currentEmployerId)) {
            throw new RuntimeException("Unauthorized: You can only deactivate your own offers");
        }

        offer.setActive(false);
        repository.save(offer);
    }

    // Vérifier les permissions d'accès à une offre
    private void checkOfferAccessPermission(JobOffer offer) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new RuntimeException("User not authenticated");
        }

        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Les employeurs ne peuvent voir que leurs propres offres non publiques
        if ("EMPLOYER".equals(user.getRole()) && !offer.getEmployerId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized: You can only view your own offers");
        }

        // Les candidats ne peuvent voir que les offres actives
        if ("CANDIDATE".equals(user.getRole()) && !offer.isActive()) {
            throw new RuntimeException("This job offer is no longer available");
        }
    }

    // Méthode pour obtenir l'ID de l'employeur connecté
    private String getCurrentEmployerId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new RuntimeException("User not authenticated");
        }

        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!"EMPLOYER".equals(user.getRole())) {
            throw new RuntimeException("User is not an employer");
        }

        return user.getId();
    }

    // Lister toutes les offres actives (pour tous)
    public List<JobOffer> listActive() {
        return repository.findByActiveTrue();
    }

    // Lister uniquement les offres de l'employeur connecté
    public List<JobOffer> listMyOffers() {
        String currentEmployerId = getCurrentEmployerId();
        return repository.findByEmployerId(currentEmployerId);
    }

    // Lister les offres actives de l'employeur connecté
    public List<JobOffer> listMyActiveOffers() {
        String currentEmployerId = getCurrentEmployerId();
        return repository.findByEmployerIdAndActiveTrue(currentEmployerId);
    }

    public List<JobOffer> listAllOffers() {
        return repository.findAll();
    }

    // Récupérer une offre avec ses candidatures
    public JobOffer getJobOfferWithApplications(String id) {
        JobOffer offer = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Offer not found"));

        // Vérifier les permissions
        checkOfferAccessPermission(offer);

        // Charger les candidatures
        List<JobApplication> applications = applicationRepository.findByJobOfferId(id);
        offer.setApplicants(applications);

        return offer;
    }

    // Récupérer les offres avec le nombre de candidats
    public List<JobOffer> getMyOffersWithApplicationCount() {
        String currentEmployerId = getCurrentEmployerId();
        List<JobOffer> offers = repository.findByEmployerId(currentEmployerId);

        // Pour chaque offre, récupérer le nombre de candidatures
        for (JobOffer offer : offers) {
            long applicationCount = applicationRepository.findByJobOfferId(offer.getId()).size();
            // Vous pouvez stocker ce count dans un champ temporaire si nécessaire
            // Par exemple, en utilisant un DTO ou en ajoutant un champ transient dans le modèle
        }

        return offers;
    }
}