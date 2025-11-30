// UserController.java - VERSION CORRIGÉE
package com.example.hirelink.Controller;

import com.example.hirelink.Model.*;
import com.example.hirelink.Repository.UserRepository;
import com.example.hirelink.Service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserService service;

    @Autowired
    private UserRepository userRepository;

    // 🔹 Récupérer un utilisateur par email - VERSION CORRIGÉE
    @GetMapping("/by-email/{email}")
    public ResponseEntity<?> getUserByEmail(@PathVariable String email) {
        Optional<User> userOpt = service.getUserByEmail(email);
        if (userOpt.isPresent()) {
            return ResponseEntity.ok(userOpt.get());
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    // 🔹 Mise à jour employer profile par email - VERSION CORRIGÉE
    @PutMapping("/by-email/{email}/employer-profile")
    public ResponseEntity<?> updateEmployerProfileByEmail(
            @PathVariable String email,
            @RequestBody EmployerProfile profile) {
        User updatedUser = service.updateEmployerProfileByEmail(email, profile);
        if (updatedUser != null) {
            return ResponseEntity.ok(updatedUser);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    // 🔹 Mise à jour job seeker profile par email - VERSION CORRIGÉE
    @PutMapping("/by-email/{email}/jobseeker-profile")
    public ResponseEntity<?> updateJobSeekerProfileByEmail(
            @PathVariable String email,
            @RequestBody JobSeekerProfile profile) {
        User updatedUser = service.updateJobSeekerProfileByEmail(email, profile);
        if (updatedUser != null) {
            return ResponseEntity.ok(updatedUser);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    // Gardez les méthodes existantes par ID - VERSION CORRIGÉE
    @GetMapping("/{id}")
    public ResponseEntity<?> getUser(@PathVariable String id) {
        Optional<User> userOpt = service.getUser(id);
        if (userOpt.isPresent()) {
            return ResponseEntity.ok(userOpt.get());
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @PutMapping("/{id}/employer-profile")
    public ResponseEntity<?> updateEmployerProfile(
            @PathVariable String id,
            @RequestBody EmployerProfile profile) {
        User updatedUser = service.updateEmployerProfile(id, profile);
        if (updatedUser != null) {
            return ResponseEntity.ok(updatedUser);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @PutMapping("/{id}/jobseeker-profile")
    public ResponseEntity<?> updateJobSeekerProfile(
            @PathVariable String id,
            @RequestBody JobSeekerProfile profile) {
        User updatedUser = service.updateJobSeekerProfile(id, profile);
        if (updatedUser != null) {
            return ResponseEntity.ok(updatedUser);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    // 🔹 Récupérer tous les job seekers
    @GetMapping("/job-seekers")
    public List<User> getAllJobSeekers() {
        return userRepository.findByRole("JOB_SEEKER");
    }

    @PutMapping("/by-email/{email}/profile-image")
    public ResponseEntity<?> updateProfileImageByEmail(
            @PathVariable String email,
            @RequestBody Map<String, String> request) {
        String imageUrl = request.get("image");
        User updatedUser = service.updateProfileImageByEmail(email, imageUrl);
        if (updatedUser != null) {
            return ResponseEntity.ok(updatedUser);
        } else {
            return ResponseEntity.notFound().build();
        }
    }
}