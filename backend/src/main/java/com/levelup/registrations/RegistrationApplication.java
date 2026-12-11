package com.levelup.registrations;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.Map;
import java.util.List;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

@SpringBootApplication
public class RegistrationApplication {
    public static void main(String[] args) {
        SpringApplication.run(RegistrationApplication.class, args);
    }
}

@RestController
@CrossOrigin(originPatterns = {"http://localhost:[5173,5174,4173]", "http://127.0.0.1:[5173,5174,4173]"})
class RegistrationController {
    private final JdbcTemplate db;

    RegistrationController(JdbcTemplate db) {
        this.db = db;
    }

    record Registration(
        @NotBlank @Size(max = 120) String name,
        @NotBlank @Email @Size(max = 254) String email,
        @NotBlank @Pattern(regexp = "MEAN Stack|MERN Stack|Full Stack") String course,
        @NotBlank @Size(max = 120) String location
    ) {}

    record AdmissionCount(String label, long count) {}
    record AdmissionSummary(List<AdmissionCount> courses, List<AdmissionCount> locations) {}

    @GetMapping("/api/registrations")
    ResponseEntity<AdmissionSummary> summary() {
        var courses = db.query("SELECT course, COUNT(*) AS total FROM registrations GROUP BY course ORDER BY total DESC, course",
            (row, index) -> new AdmissionCount(row.getString("course"), row.getLong("total")));
        var locations = db.query("SELECT location, COUNT(*) AS total FROM registrations WHERE location IS NOT NULL GROUP BY location ORDER BY total DESC, location",
            (row, index) -> new AdmissionCount(row.getString("location"), row.getLong("total")));
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(new AdmissionSummary(courses, locations));
    }

    @PostMapping("/api/registrations")
    @ResponseStatus(HttpStatus.CREATED)
    Map<String, String> register(@Valid @RequestBody Registration registration) {
        db.update("INSERT INTO registrations (name, email, course, location) VALUES (?, ?, ?, ?)",
            registration.name().strip(), registration.email(), registration.course(), registration.location().strip());
        return Map.of("message", "Registration saved.");
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    Map<String, String> invalidRegistration() {
        return Map.of("message", "Complete all fields and enter a valid email address.");
    }

    @ExceptionHandler(DataAccessException.class)
    @ResponseStatus(HttpStatus.SERVICE_UNAVAILABLE)
    Map<String, String> databaseUnavailable() {
        return Map.of("message", "Registration is temporarily unavailable.");
    }
}
