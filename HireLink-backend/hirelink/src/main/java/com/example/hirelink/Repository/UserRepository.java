// UserRepository.java
package com.example.hirelink.Repository;

import com.example.hirelink.Model.User;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends MongoRepository<User, String> {
    Optional<User> findByEmail(String email); // Cette méthode doit exister
    List<User> findByRole(String role);}