package com.levelup.registrations;

import static org.junit.jupiter.api.Assertions.*;

import java.net.CookieManager;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.jdbc.core.JdbcTemplate;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {
    "spring.datasource.url=jdbc:h2:mem:accounts;MODE=PostgreSQL",
    "spring.datasource.username=sa",
    "spring.datasource.password=",
    "LMS_ADMIN_EMAIL=admin@example.test",
    "LMS_ADMIN_PASSWORD=integration-test-password"
})
class AccountsTest {
    @LocalServerPort int port;
    @Autowired JdbcTemplate db;

    @Test
    void accountsManageCoursesAndAssignmentsWithinTheirRoles() throws Exception {
        var student = client();
        var faculty = client();
        var admin = client();
        var anonymous = client();
        assertEquals(401, call(anonymous, "/dashboard", null).statusCode());
        assertEquals(202, call(anonymous, "/signup", account("faculty")).statusCode());
        assertEquals(202, call(anonymous, "/signup", account("admin").replace("admin@", "pending-admin@")).statusCode());
        assertEquals(409, call(anonymous, "/signup", account("faculty")).statusCode());
        var pendingFaculty = db.queryForObject("SELECT id FROM lms_account_requests WHERE email = 'faculty@example.test'", String.class);
        var pendingAdmin = db.queryForObject("SELECT id FROM lms_account_requests WHERE email = 'pending-admin@example.test'", String.class);
        assertEquals(401, call(faculty, "/signin", credentials("faculty", "faculty")).statusCode());
        assertEquals(401, call(anonymous, "/signin", credentials("pending-admin", "admin")).statusCode());
        assertEquals(201, call(anonymous, "/signup", account("student")).statusCode());
        var hash = db.queryForObject("SELECT password_hash FROM lms_accounts WHERE email = 'student@example.test'", String.class);
        assertNotEquals("integration-test-password", hash);
        assertEquals(409, call(anonymous, "/signup", account("student")).statusCode());
        assertEquals(401, call(student, "/signin", credentials("student", "admin")).statusCode());
        assertEquals(200, call(student, "/signin", credentials("student", "student")).statusCode());
        assertEquals(403, call(student, "/requests/" + pendingFaculty + "/approve", "{}").statusCode());
        assertFalse(call(student, "/dashboard", null).body().contains("faculty@example.test"));
        assertEquals(403, call(student, "/users", account("faculty")).statusCode());
        assertEquals(403, call(student, "/assignments", assignment()).statusCode());
        assertEquals(200, call(admin, "/signin", credentials("admin", "admin")).statusCode());
        var adminDashboard = call(admin, "/dashboard", null).body();
        assertTrue(adminDashboard.contains("faculty@example.test"));
        assertFalse(adminDashboard.contains("password_hash"));
        assertEquals(204, call(admin, "/requests/" + pendingFaculty + "/approve", "{}").statusCode());
        assertEquals(404, call(admin, "/requests/" + pendingFaculty + "/approve", "{}").statusCode());
        assertEquals(204, call(admin, "/requests/" + pendingAdmin + "/decline", "{}").statusCode());
        assertEquals(401, call(anonymous, "/signin", credentials("pending-admin", "admin")).statusCode());
        assertEquals(202, call(anonymous, "/signup", account("admin").replace("admin@", "pending-admin@")).statusCode());
        var newAdminRequest = db.queryForObject("SELECT id FROM lms_account_requests WHERE email = 'pending-admin@example.test'", String.class);
        assertEquals(204, call(admin, "/requests/" + newAdminRequest + "/approve", "{}").statusCode());
        assertEquals(200, call(anonymous, "/signin", credentials("pending-admin", "admin")).statusCode());
        assertEquals("MERN Stack", db.queryForObject("SELECT course FROM lms_account_courses WHERE account_id = ?", String.class, newAdminRequest));
        assertEquals(201, call(admin, "/catalog", "{\"course\":\"Data Engineering\"}").statusCode());
        assertEquals(200, call(faculty, "/signin", credentials("faculty", "faculty")).statusCode());
        assertEquals(403, call(faculty, "/catalog", "{\"course\":\"Unauthorized\"}").statusCode());
        assertEquals(403, call(faculty, "/users", account("admin")).statusCode());
        assertEquals(201, call(faculty, "/users", account("student").replace("student@", "new-student@")).statusCode());
        var otherStudent = db.queryForObject("SELECT id FROM lms_accounts WHERE email = 'student@example.test'", String.class);
        var managedStudent = db.queryForObject("SELECT id FROM lms_accounts WHERE email = 'new-student@example.test'", String.class);
        assertEquals(403, call(faculty, "/placements", placement(otherStudent)).statusCode());
        assertEquals(204, call(faculty, "/placements", placement(managedStudent)).statusCode());
        assertEquals(201, call(faculty, "/assignments", assignment()).statusCode());
        assertFalse(call(student, "/dashboard", null).body().contains("Final project"));
        assertEquals(204, call(student, "/courses", "{\"course\":\"Data Engineering\"}").statusCode());
        var dashboard = call(student, "/dashboard", null);
        assertTrue(dashboard.body().contains("Final project"));
        assertFalse(dashboard.body().contains("new-student@example.test"));
        assertFalse(dashboard.body().contains(hash));
        assertEquals(204, call(student, "/signout", "{}").statusCode());
        assertEquals(401, call(student, "/dashboard", null).statusCode());
    }

    private static HttpClient client() {
        return HttpClient.newBuilder().cookieHandler(new CookieManager()).build();
    }

    private static String account(String role) {
        return """
            {"name":"Example","email":"%s@example.test","password":"integration-test-password","role":"%s","course":"MERN Stack","remarks":""}
            """.formatted(role, role);
    }

    private static String credentials(String user, String role) {
        return """
            {"email":"%s@example.test","password":"integration-test-password","role":"%s"}
            """.formatted(user, role);
    }

    private static String placement(String id) {
        return """
            {"studentId":"%s","course":"Data Engineering"}
            """.formatted(id);
    }

    private static String assignment() {
        return """
            {"course":"Data Engineering","title":"Final project","instructions":"Write a report."}
            """;
    }

    private HttpResponse<String> call(HttpClient client, String path, String body) throws Exception {
        var request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/api/accounts" + path))
            .timeout(Duration.ofSeconds(15));
        if (body != null) request.header("X-LMS-Request", "1").header("Content-Type", "application/json")
            .POST(HttpRequest.BodyPublishers.ofString(body));
        return client.send(request.build(), HttpResponse.BodyHandlers.ofString());
    }
}
