// UserService.java - VERSION CORRIGÉE
package com.example.hirelink.Service;

import com.example.hirelink.Model.User;
import com.example.hirelink.Model.EmployerProfile;
import com.example.hirelink.Model.JobSeekerProfile;
import com.example.hirelink.Repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    // Méthode existante par ID - Retourne Optional
    public Optional<User> getUser(String id) {
        return userRepository.findById(id);
    }

    // NOUVELLE méthode pour récupérer par email - Retourne Optional
    public Optional<User> getUserByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    // Méthode existante par ID - Pour compatibilité
    public User getUserById(String id) {
        return userRepository.findById(id).orElse(null);
    }

    // Méthode par email - Pour compatibilité
    public User getUserByEmailDirect(String email) {
        return userRepository.findByEmail(email).orElse(null);
    }

    // Méthode existante par ID
    public User updateEmployerProfile(String id, EmployerProfile profile) {
        Optional<User> userOpt = userRepository.findById(id);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            user.setEmployerProfile(profile);
            return userRepository.save(user);
        }
        return null;
    }

    // NOUVELLE méthode par email
    public User updateEmployerProfileByEmail(String email, EmployerProfile profile) {
        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            user.setEmployerProfile(profile);
            return userRepository.save(user);
        }
        return null;
    }

    // Méthode existante par ID
    public User updateJobSeekerProfile(String id, JobSeekerProfile profile) {
        Optional<User> userOpt = userRepository.findById(id);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            user.setJobSeekerProfile(profile);
            return userRepository.save(user);
        }
        return null;
    }

    // NOUVELLE méthode par email
    public User updateJobSeekerProfileByEmail(String email, JobSeekerProfile profile) {
        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            user.setJobSeekerProfile(profile);
            return userRepository.save(user);
        }
        return null;
    }

    // UserService.java - Ajoutez cette méthode
    public List<User> getAllJobSeekers() {
        return userRepository.findByRole("JOB_SEEKER");
    }

    // Mettre à jour l'image de profil par email
    public User updateProfileImageByEmail(String email, String imageUrl) {
        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            user.setImage(imageUrl);
            return userRepository.save(user);
        }
        return null;
    }
}