
package com.jobtrack.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.jobtrack.model.JobApplication;
import com.jobtrack.repository.ApplicationRepository;

@Service
public class ApplicationService {

    private final ApplicationRepository repository;

    public ApplicationService(ApplicationRepository repository) {
        this.repository = repository;
    }

    // Get all applications
    public List<JobApplication> getAllApplications() {
        return repository.findAll();
    }

    // Get application by ID
    public Optional<JobApplication> getApplicationById(int id) {
        return repository.findById(id);
    }

    // Add application
    public JobApplication addApplication(JobApplication application) {
        repository.save(application);
        return application;
    }

    // Update application
    public boolean updateApplication(int id, JobApplication application) {
        return repository.update(id, application) > 0;
    }

    // Delete application
    public boolean deleteApplication(int id) {
        return repository.deleteById(id) > 0;
    }
}
