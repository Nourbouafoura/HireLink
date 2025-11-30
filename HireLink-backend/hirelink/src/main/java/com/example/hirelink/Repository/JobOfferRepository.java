package com.example.hirelink.Repository;

import com.example.hirelink.Model.JobOffer;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface JobOfferRepository extends MongoRepository<JobOffer, String> {
    List<JobOffer> findByActiveTrue();
    List<JobOffer> findByEmployerId(String employerId);
    List<JobOffer> findByEmployerIdAndActiveTrue(String employerId);
    List<JobOffer> findBySkillsIn(List<String> skills);
    List<JobOffer> findByLocation(String location);
}