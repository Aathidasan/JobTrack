
package com.jobtrack.model;

import java.time.LocalDate;

public class JobApplication {

    private int applicationId;
    private String companyName;
    private String jobRole;
    private String status;
    private LocalDate appliedDate;

    // Default Constructor
    public JobApplication() {
    }

    // Parameterized Constructor
    public JobApplication(int applicationId, String companyName,
                          String jobRole, String status,
                          LocalDate appliedDate) {

        this.applicationId = applicationId;
        this.companyName = companyName;
        this.jobRole = jobRole;
        this.status = status;
        this.appliedDate = appliedDate;
    }

    // Getters and Setters

    public int getApplicationId() {
        return applicationId;
    }

    public void setApplicationId(int applicationId) {
        this.applicationId = applicationId;
    }

    public String getCompanyName() {
        return companyName;
    }

    public void setCompanyName(String companyName) {
        this.companyName = companyName;
    }

    public String getJobRole() {
        return jobRole;
    }

    public void setJobRole(String jobRole) {
        this.jobRole = jobRole;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDate getAppliedDate() {
        return appliedDate;
    }

    public void setAppliedDate(LocalDate appliedDate) {
        this.appliedDate = appliedDate;
    }
}
