package com.example.hirelink.Dto;

import lombok.Data;
import java.util.List;

@Data
public class JobOfferWithStatsDTO {
    private String id;
    private String title;
    private String description;
    private List<String> skills;
    private String location;
    private double salary;
    private boolean active;
    private int applicationCount;

    // Constructeur depuis JobOffer
    public JobOfferWithStatsDTO(com.example.hirelink.Model.JobOffer offer, int applicationCount) {
        this.id = offer.getId();
        this.title = offer.getTitle();
        this.description = offer.getDescription();
        this.skills = offer.getSkills();
        this.location = offer.getLocation();
        this.salary = offer.getSalary();
        this.active = offer.isActive();
        this.applicationCount = applicationCount;
    }
}