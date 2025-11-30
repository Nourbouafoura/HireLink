// JobApplication.java
package com.example.hirelink.Model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.Date;
import java.util.List;

@Document(collection = "job_applications")
@Data
public class JobApplication {
    @Id
    private String id;
    private String jobOfferId;
    private String jobSeekerId;
    private String jobSeekerName;
    private String jobSeekerEmail;
    private Date appliedAt;
    private String status; // "pending", "reviewed", "accepted", "rejected"
    private String cvUrl;
    private List<String> skills;
    private String experience;

    // Informations sur l'offre (pour faciliter les requêtes)
    private String jobTitle;
    private String companyName;

    public JobApplication() {
        this.appliedAt = new Date();
        this.status = "pending";
    }
}