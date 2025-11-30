package com.example.hirelink.Model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.ArrayList;
import java.util.List;

@Document(collection = "job_offers")
@Data
public class JobOffer {
    @Id
    private String id;
    private String employerId;

    private String title;
    private String description;
    private List<String> skills;
    private String location;
    private double salary;

    private boolean active = true;

    private List<JobApplication> applicants = new ArrayList<>();

    // Ajouter cette méthode pour compter les candidats
    public int getApplicantsCount() {
        return applicants != null ? applicants.size() : 0;
    }
}

