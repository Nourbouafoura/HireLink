// ApplicationResponse.java (optionnel)
package com.example.hirelink.Dto;

import lombok.Data;
import java.util.Date;
import java.util.List;

@Data
public class ApplicationResponse {
    private String id;
    private String jobOfferId;
    private String jobTitle;
    private String jobSeekerName;
    private String jobSeekerEmail;
    private Date appliedAt;
    private String status;
    private List<String> skills;
    private String experience;
}