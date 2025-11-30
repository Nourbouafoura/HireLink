// JobApplicationRepository.java
package com.example.hirelink.Repository;

import com.example.hirelink.Model.JobApplication;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface JobApplicationRepository extends MongoRepository<JobApplication, String> {
    List<JobApplication> findByJobOfferId(String jobOfferId);
    List<JobApplication> findByJobSeekerId(String jobSeekerId);
    boolean existsByJobOfferIdAndJobSeekerId(String jobOfferId, String jobSeekerId);
    List<JobApplication> findByJobOfferIdIn(List<String> jobOfferIds);
    int countByJobOfferId(String jobOfferId);
    Optional<JobApplication> findById(String id);
}