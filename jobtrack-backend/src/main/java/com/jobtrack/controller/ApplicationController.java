
package com.jobtrack.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.jobtrack.model.JobApplication;
import com.jobtrack.service.ApplicationService;

@RestController
@RequestMapping("/api/applications")
@CrossOrigin(origins = "http://localhost:5173")
public class ApplicationController {

    private final ApplicationService service;

    public ApplicationController(ApplicationService service) {
        this.service = service;
    }

    // GET all applications
    @GetMapping
    public List<JobApplication> getAllApplications() {
        return service.getAllApplications();
    }

    // GET application by ID
    @GetMapping("/{id}")
    public ResponseEntity<JobApplication> getApplicationById(@PathVariable int id) {
        return service.getApplicationById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // POST new application
    @PostMapping
    public ResponseEntity<JobApplication> addApplication(
            @RequestBody JobApplication application) {

        JobApplication saved = service.addApplication(application);

        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    // PUT update application
    @PutMapping("/{id}")
    public ResponseEntity<Void> updateApplication(
            @PathVariable int id,
            @RequestBody JobApplication application) {

        boolean updated = service.updateApplication(id, application);

        if (updated) {
            return ResponseEntity.ok().build();
        }

        return ResponseEntity.notFound().build();
    }

    // DELETE application
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteApplication(@PathVariable int id) {

        boolean deleted = service.deleteApplication(id);

        if (deleted) {
            return ResponseEntity.noContent().build();
        }

        return ResponseEntity.notFound().build();
    }
}
