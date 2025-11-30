package com.example.hirelink.Dto;


import lombok.Data;
import java.util.List;

@Data
public class RegisterRequest {
    private String role; // "EMPLOYER" ou "JOB_SEEKER"
    private String email;
    private String password;
    private String name;

    // Employer
    private String companyName;
    private String description;
    private String location;

    // JobSeeker
    private List<String> skills;
    private String experience;
    private String cvUrl;
}

