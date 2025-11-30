package com.example.hirelink.Service;

import com.example.hirelink.Dto.AuthResponse;
import com.example.hirelink.Dto.LoginRequest;
import com.example.hirelink.Dto.RegisterRequest;
import com.example.hirelink.Model.EmployerProfile;
import com.example.hirelink.Model.JobSeekerProfile;
import com.example.hirelink.Model.User;
import com.example.hirelink.Repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }
    // AuthService.java - MÉTHODES AMÉLIORÉES
// AuthService.java - VERSION SIMPLIFIÉE
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsById(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        User user = new User();
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole());
        user.setName(request.getName());

        // Créer le profil selon le rôle
        if ("EMPLOYER".equals(request.getRole())) {
            EmployerProfile employerProfile = new EmployerProfile();
            employerProfile.setCompanyName(request.getCompanyName());
            employerProfile.setDescription(request.getDescription());
            employerProfile.setLocation(request.getLocation());
            user.setEmployerProfile(employerProfile);
        } else if ("JOB_SEEKER".equals(request.getRole())) {
            JobSeekerProfile jobSeekerProfile = new JobSeekerProfile();
            jobSeekerProfile.setSkills(request.getSkills());
            jobSeekerProfile.setExperience(request.getExperience());
            jobSeekerProfile.setCvUrl(request.getCvUrl());
            user.setJobSeekerProfile(jobSeekerProfile);
        }

        userRepository.save(user);

        String token = jwtService.generateToken(user);
        return new AuthResponse(token, user.getRole(), user.getName(), "Registration successful");
    }

    public AuthResponse login(LoginRequest request) {
        System.out.println("🔐 Login attempt for: " + request.getEmail());

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> {
                    System.out.println("❌ User not found: " + request.getEmail());
                    return new RuntimeException("User not found");
                });

        System.out.println("✅ User found: " + user.getEmail());

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            System.out.println("❌ Invalid password for: " + request.getEmail());
            throw new RuntimeException("Invalid credentials");
        }

        System.out.println("✅ Password valid for: " + request.getEmail());

        String token = jwtService.generateToken(user);
        System.out.println("✅ Token generated: " + token);

        return new AuthResponse(token, user.getRole(), user.getName(), "Login successful");
    }
}
