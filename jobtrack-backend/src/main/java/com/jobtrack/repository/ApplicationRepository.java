
package com.jobtrack.repository;

import java.sql.Date;
import java.util.List;
import java.util.Optional;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.jobtrack.model.JobApplication;

@Repository
public class ApplicationRepository {

    private final JdbcTemplate jdbcTemplate;

    public ApplicationRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    // 1. Get all applications
    public List<JobApplication> findAll() {

        String sql = "SELECT * FROM applications";

        return jdbcTemplate.query(sql, (rs, rowNum) -> {

            JobApplication application = new JobApplication();

            application.setApplicationId(rs.getInt("application_id"));
            application.setCompanyName(rs.getString("company_name"));
            application.setJobRole(rs.getString("job_role"));
            application.setStatus(rs.getString("status"));

            Date date = rs.getDate("applied_date");

            if (date != null) {
                application.setAppliedDate(date.toLocalDate());
            }

            return application;
        });
    }

    // 2. Get application by ID
    public Optional<JobApplication> findById(int id) {

        String sql = "SELECT * FROM applications WHERE application_id = ?";

        List<JobApplication> results = jdbcTemplate.query(
            sql,
            (rs, rowNum) -> {

                JobApplication application = new JobApplication();

                application.setApplicationId(rs.getInt("application_id"));
                application.setCompanyName(rs.getString("company_name"));
                application.setJobRole(rs.getString("job_role"));
                application.setStatus(rs.getString("status"));

                Date date = rs.getDate("applied_date");

                if (date != null) {
                    application.setAppliedDate(date.toLocalDate());
                }

                return application;
            },
            id
        );

        return results.stream().findFirst();
    }

    // 3. Add application
    public int save(JobApplication application) {

        String sql = "INSERT INTO applications "
                + "(application_id, company_name, job_role, status, applied_date) "
                + "VALUES (?, ?, ?, ?, ?)";

        return jdbcTemplate.update(
            sql,
            application.getApplicationId(),
            application.getCompanyName(),
            application.getJobRole(),
            application.getStatus(),
            application.getAppliedDate() == null
                ? null
                : Date.valueOf(application.getAppliedDate())
        );
    }

    // 4. Update application
    public int update(int id, JobApplication application) {

        String sql = "UPDATE applications SET "
                + "company_name = ?, job_role = ?, status = ?, applied_date = ? "
                + "WHERE application_id = ?";

        return jdbcTemplate.update(
            sql,
            application.getCompanyName(),
            application.getJobRole(),
            application.getStatus(),
            application.getAppliedDate() == null
                ? null
                : Date.valueOf(application.getAppliedDate()),
            id
        );
    }

    // 5. Delete application
    public int deleteById(int id) {

        String sql = "DELETE FROM applications WHERE application_id = ?";

        return jdbcTemplate.update(sql, id);
    }
}
