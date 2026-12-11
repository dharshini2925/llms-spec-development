package com.levelup.registrations;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.dao.DataAccessException;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/accounts")
class AccountsController {
    enum Role { student, faculty, admin }

    record Account(String id, String name, String email, Role role, String remarks) {}
    record Credentials(@NotBlank @Email @Size(max = 254) String email,
        @NotBlank @Size(max = 128) String password, @NotNull Role role) {}
    record NewAccount(@NotBlank @Size(max = 120) String name, @NotBlank @Email @Size(max = 254) String email,
        @NotBlank @Size(min = 12, max = 128) String password, @NotNull Role role,
        @NotBlank @Size(max = 120) String course, @Size(max = 1000) String remarks) {}
    record CourseInput(@NotBlank @Size(max = 120) String course) {}
    record Placement(@NotBlank @Size(max = 36) String studentId, @NotBlank @Size(max = 120) String course) {}
    record Assignment(@NotBlank @Size(max = 120) String course, @NotBlank @Size(max = 120) String title,
        @NotBlank @Size(max = 2000) String instructions) {}

    private final JdbcTemplate db;
    private final String dummyHash = Passwords.hash("unused-login-placeholder");
    private long loginWindow;
    private int loginCount;

    AccountsController(JdbcTemplate db) { this.db = db; }

    @PostMapping(value = "/signup", headers = "X-LMS-Request=1")
    @Transactional
    public ResponseEntity<Void> signup(@Valid @RequestBody NewAccount input) {
        var course = validateCourse(input.course());
        var normalizedEmail = email(input.email());
        if (db.queryForObject("SELECT COUNT(*) FROM lms_accounts WHERE email = ?", Long.class, normalizedEmail) != 0
                || db.queryForObject("SELECT COUNT(*) FROM lms_account_requests WHERE email = ?", Long.class, normalizedEmail) != 0) {
            throw new DuplicateKeyException("Email already used");
        }
        if (input.role() == Role.student) {
            create(input, null);
            return ResponseEntity.status(HttpStatus.CREATED).build();
        }
        db.update("INSERT INTO lms_account_requests (id, name, email, password_hash, role, course, remarks) VALUES (?, ?, ?, ?, ?, ?, ?)",
            UUID.randomUUID().toString(), input.name().strip(), normalizedEmail, Passwords.hash(input.password()),
            input.role().name(), course, input.remarks() == null ? "" : input.remarks().strip());
        return ResponseEntity.accepted().build();
    }

    @PostMapping(value = "/signin", headers = "X-LMS-Request=1")
    Account signin(@Valid @RequestBody Credentials input, HttpServletRequest request) {
        limitSignIn();
        var rows = db.queryForList("SELECT id, password_hash FROM lms_accounts WHERE email = ? AND role = ?",
            email(input.email()), input.role().name());
        var match = rows.isEmpty() ? Map.<String, Object>of() : rows.get(0);
        var valid = Passwords.matches(input.password(), (String) match.getOrDefault("password_hash", dummyHash));
        if (!valid || match.isEmpty()) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email, password, or user type is incorrect.");
        var old = request.getSession(false);
        if (old != null) old.invalidate();
        var account = find((String) match.get("id"));
        request.getSession().setAttribute("accountId", account.id());
        return account;
    }

    @PostMapping(value = "/signout", headers = "X-LMS-Request=1")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void signout(HttpServletRequest request) {
        var session = request.getSession(false);
        if (session != null) session.invalidate();
    }

    @GetMapping("/dashboard")
    ResponseEntity<Map<String, Object>> dashboard(HttpServletRequest request) {
        var account = require(request);
        var result = new java.util.LinkedHashMap<String, Object>();
        result.put("account", account);
        result.put("catalog", db.queryForList("SELECT name FROM lms_courses ORDER BY name", String.class));
        result.put("courses", db.queryForList("SELECT course FROM lms_account_courses WHERE account_id = ? ORDER BY course", String.class, account.id()));
        if (account.role() == Role.student) {
            result.put("assignments", db.queryForList("""
                SELECT a.id AS "id", a.course AS "course", a.title AS "title", a.instructions AS "instructions"
                FROM lms_assignments a JOIN lms_account_courses c ON c.course = a.course
                WHERE c.account_id = ? ORDER BY a.id DESC
                """, account.id()));
        }
        if (account.role() == Role.faculty) {
            result.put("students", db.queryForList("""
                SELECT id AS "id", name AS "name", email AS "email"
                FROM lms_accounts WHERE role = 'student' AND created_by = ? ORDER BY name, id
                """, account.id()));
        }
        if (account.role() == Role.admin) {
            result.put("requests", db.queryForList("""
                SELECT id AS "id", name AS "name", email AS "email", role AS "role", course AS "course", remarks AS "remarks"
                FROM lms_account_requests ORDER BY name, id
                """));
        }
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(result);
    }

    @PostMapping(value = "/requests/{id}/approve", headers = "X-LMS-Request=1")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void approve(@PathVariable UUID id, HttpServletRequest request) {
        var admin = require(request, Role.admin);
        var pending = db.query("SELECT name, email, password_hash, role, course, remarks FROM lms_account_requests WHERE id = ? FOR UPDATE",
            (row, i) -> new PendingAccount(row.getString("name"), row.getString("email"), row.getString("password_hash"),
                Role.valueOf(row.getString("role")), row.getString("course"), row.getString("remarks")), id.toString())
            .stream().findFirst().orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "This request is no longer pending."));
        insertAccount(id.toString(), pending.name(), pending.email(), pending.hash(), pending.role(), pending.remarks(), admin.id());
        addCourse(id.toString(), pending.course());
        db.update("DELETE FROM lms_account_requests WHERE id = ?", id.toString());
    }

    private record PendingAccount(String name, String email, String hash, Role role, String course, String remarks) {}

    @PostMapping(value = "/requests/{id}/decline", headers = "X-LMS-Request=1")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void decline(@PathVariable UUID id, HttpServletRequest request) {
        require(request, Role.admin);
        if (db.update("DELETE FROM lms_account_requests WHERE id = ?", id.toString()) == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "This request is no longer pending.");
        }
    }

    @PostMapping(value = "/users", headers = "X-LMS-Request=1")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public void addUser(@Valid @RequestBody NewAccount input, HttpServletRequest request) {
        var actor = require(request, Role.faculty, Role.admin);
        if (actor.role() == Role.faculty && input.role() != Role.student) throw denied();
        create(input, actor.id());
        if (actor.role() == Role.faculty) addCourse(actor.id(), input.course().strip());
    }

    @GetMapping("/catalog")
    ResponseEntity<java.util.List<String>> catalog() {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
            .body(db.queryForList("SELECT name FROM lms_courses ORDER BY name", String.class));
    }

    @PostMapping(value = "/catalog", headers = "X-LMS-Request=1")
    @ResponseStatus(HttpStatus.CREATED)
    void addCatalogCourse(@Valid @RequestBody CourseInput input, HttpServletRequest request) {
        require(request, Role.admin);
        db.update("INSERT INTO lms_courses (name) VALUES (?)", input.course().strip());
    }

    @PostMapping(value = "/courses", headers = "X-LMS-Request=1")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void addStudentCourse(@Valid @RequestBody CourseInput input, HttpServletRequest request) {
        var student = require(request, Role.student);
        var course = validateCourse(input.course());
        addCourse(student.id(), course);
    }

    @PostMapping(value = "/placements", headers = "X-LMS-Request=1")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void assignCourse(@Valid @RequestBody Placement input, HttpServletRequest request) {
        var faculty = require(request, Role.faculty);
        var allowed = db.queryForObject("SELECT COUNT(*) FROM lms_accounts WHERE id = ? AND role = 'student' AND created_by = ?",
            Long.class, input.studentId(), faculty.id());
        if (allowed == 0) throw denied();
        var course = validateCourse(input.course());
        addCourse(input.studentId(), course);
        addCourse(faculty.id(), course);
    }

    @PostMapping(value = "/assignments", headers = "X-LMS-Request=1")
    @ResponseStatus(HttpStatus.CREATED)
    void addAssignment(@Valid @RequestBody Assignment input, HttpServletRequest request) {
        var faculty = require(request, Role.faculty);
        var course = input.course().strip();
        var allowed = db.queryForObject("SELECT COUNT(*) FROM lms_account_courses WHERE account_id = ? AND course = ?",
            Long.class, faculty.id(), course);
        if (allowed == 0) throw denied();
        db.update("INSERT INTO lms_assignments (faculty_id, course, title, instructions) VALUES (?, ?, ?, ?)",
            faculty.id(), course, input.title().strip(), input.instructions().strip());
    }

    private synchronized void limitSignIn() {
        // shortcut: one limit for the local instance, use per-client and per-account limits for shared deployments
        var minute = System.currentTimeMillis() / 60_000;
        if (minute != loginWindow) {
            loginWindow = minute;
            loginCount = 0;
        }
        if (loginCount >= 30) throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Too many sign-in attempts. Try again in a minute.");
        loginCount++;
    }

    private void create(NewAccount input, String actor) {
        var course = validateCourse(input.course());
        var id = UUID.randomUUID().toString();
        insertAccount(id, input.name().strip(), email(input.email()), Passwords.hash(input.password()), input.role(),
            input.remarks() == null ? "" : input.remarks().strip(), actor);
        addCourse(id, course);
    }

    private void insertAccount(String id, String name, String email, String hash, Role role, String remarks, String actor) {
        db.update("INSERT INTO lms_accounts (id, name, email, password_hash, role, remarks, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)",
            id, name, email, hash, role.name(), remarks, actor);
    }

    private String validateCourse(String name) {
        var course = name.strip();
        if (db.queryForObject("SELECT COUNT(*) FROM lms_courses WHERE name = ?", Long.class, course) == 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose an available course.");
        }
        return course;
    }

    private void addCourse(String accountId, String course) {
        db.update("INSERT INTO lms_account_courses (account_id, course) VALUES (?, ?) ON CONFLICT DO NOTHING", accountId, course);
    }

    private Account require(HttpServletRequest request, Role... roles) {
        var session = request.getSession(false);
        if (session == null || !(session.getAttribute("accountId") instanceof String id)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sign in to continue.");
        }
        var account = find(id);
        if (roles.length > 0 && !java.util.Arrays.asList(roles).contains(account.role())) throw denied();
        return account;
    }

    private Account find(String id) {
        return db.query("SELECT id, name, email, role, remarks FROM lms_accounts WHERE id = ?",
            (row, i) -> new Account(row.getString("id"), row.getString("name"), row.getString("email"),
                Role.valueOf(row.getString("role")), row.getString("remarks")), id)
            .stream().findFirst().orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sign in to continue."));
    }

    static String email(String value) { return value.strip().toLowerCase(Locale.ROOT); }

    private static ResponseStatusException denied() {
        return new ResponseStatusException(HttpStatus.FORBIDDEN, "Your account cannot perform this action.");
    }

    @ExceptionHandler(ResponseStatusException.class)
    ResponseEntity<Map<String, String>> controlledError(ResponseStatusException error) {
        return ResponseEntity.status(error.getStatusCode()).body(Map.of("message", error.getReason()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    Map<String, String> invalid() {
        return Map.of("message", "Check the required fields and use a password of at least 12 characters when creating an account.");
    }

    @ExceptionHandler(DuplicateKeyException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    Map<String, String> duplicate() {
        return Map.of("message", "This account email or course already exists.");
    }

    @ExceptionHandler(DataAccessException.class)
    @ResponseStatus(HttpStatus.SERVICE_UNAVAILABLE)
    Map<String, String> unavailable() {
        return Map.of("message", "The account service is temporarily unavailable.");
    }
}

@Configuration(proxyBeanMethods = false)
class AdminSetup {
    @Bean
    ApplicationRunner bootstrapAdmin(JdbcTemplate db, @Value("${LMS_ADMIN_EMAIL:}") String email,
                                    @Value("${LMS_ADMIN_PASSWORD:}") String password) {
        return args -> {
            if (email.isBlank() && password.isEmpty()) return;
            if (!email.matches("[^@\\s]+@[^@\\s]+") || email.length() > 254 || password.isBlank()
                || password.length() < 12 || password.length() > 128) {
                throw new IllegalStateException("Configure a valid LMS admin email and a password of 12 to 128 characters.");
            }
            var normalized = AccountsController.email(email);
            if (db.queryForObject("SELECT COUNT(*) FROM lms_accounts WHERE email = ?", Long.class, normalized) != 0) return;
            db.update("INSERT INTO lms_accounts (id, name, email, password_hash, role, remarks) VALUES (?, ?, ?, ?, 'admin', '') ON CONFLICT DO NOTHING",
                UUID.randomUUID().toString(), "Administrator", normalized, Passwords.hash(password));
        };
    }
}
