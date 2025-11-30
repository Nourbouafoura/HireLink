package com.example.hirelink.Model;
import lombok.Data;

import java.util.List;

@Data
public class JobSeekerProfile {
    private List<String> skills;
    private String cvUrl;
    private String experience;
}
