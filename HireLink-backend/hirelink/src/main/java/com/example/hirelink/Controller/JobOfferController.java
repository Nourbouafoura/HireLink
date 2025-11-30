package com.example.hirelink.Controller;

import com.example.hirelink.Model.JobOffer;
import com.example.hirelink.Service.JobOfferService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/job-offers")
public class JobOfferController {

    @Autowired
    public JobOfferService service;

    @PostMapping
    public JobOffer create(@RequestBody JobOffer offer) {
        return service.create(offer);
    }

    @GetMapping("/all")
    public List<JobOffer> listAllOffers() {
        return service.listAllOffers();
    }

    // Endpoint pour voir toutes les offres actives (pour tous)
    @GetMapping("/public")
    public List<JobOffer> listAllActive() {
        return service.listActive();
    }

    // Endpoint pour voir uniquement mes offres
    @GetMapping("/my-offers")
    public List<JobOffer> listMyOffers() {
        return service.listMyOffers();
    }

    // Endpoint pour voir uniquement mes offres actives
    @GetMapping("/my-offers/active")
    public List<JobOffer> listMyActiveOffers() {
        return service.listMyActiveOffers();
    }

    // Endpoint pour voir le détail d'une offre spécifique
    @GetMapping("/{id}")
    public ResponseEntity<JobOffer> getOfferById(@PathVariable String id) {
        try {
            JobOffer offer = service.getJobOfferById(id);
            return ResponseEntity.ok(offer);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // Endpoint pour voir le détail d'une offre avec ses candidatures
    @GetMapping("/{id}/with-applications")
    public ResponseEntity<JobOffer> getOfferWithApplications(@PathVariable String id) {
        try {
            JobOffer offer = service.getJobOfferWithApplications(id);
            return ResponseEntity.ok(offer);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // Endpoint pour mettre à jour une offre
    @PutMapping("/{id}")
    public ResponseEntity<JobOffer> updateOffer(@PathVariable String id, @RequestBody JobOffer offerDetails) {
        try {
            JobOffer updatedOffer = service.updateJobOffer(id, offerDetails);
            return ResponseEntity.ok(updatedOffer);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // Endpoint pour désactiver une offre
    @PutMapping("/{id}/deactivate")
    public ResponseEntity<?> deactivate(@PathVariable String id) {
        try {
            service.deactivate(id);
            return ResponseEntity.ok().build();
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Endpoint pour activer une offre
    @PutMapping("/{id}/activate")
    public ResponseEntity<?> activate(@PathVariable String id) {
        try {
            service.activate(id);
            return ResponseEntity.ok().build();
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Endpoint pour supprimer une offre
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteOffer(@PathVariable String id) {
        try {
            service.deleteJobOffer(id);
            return ResponseEntity.ok().build();
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Endpoint pour récupérer mes offres avec le nombre de candidats
    @GetMapping("/my-offers/with-stats")
    public List<JobOffer> getMyOffersWithApplicationCount() {
        return service.getMyOffersWithApplicationCount();
    }
}