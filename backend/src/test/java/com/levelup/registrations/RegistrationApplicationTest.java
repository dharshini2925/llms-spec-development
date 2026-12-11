package com.levelup.registrations;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.jdbc.core.JdbcTemplate;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {
    "spring.datasource.url=jdbc:h2:mem:registrations;MODE=PostgreSQL",
    "spring.datasource.username=sa",
    "spring.datasource.password="
})
class RegistrationApplicationTest {
    @LocalServerPort int port;
    @Autowired JdbcTemplate db;
    private final HttpClient client = HttpClient.newHttpClient();

    @Test
    void validatesAndPersistsRegistration() throws Exception {
        var empty = summary();
        assertEquals(200, empty.statusCode());
        assertTrue(empty.body().contains("\"courses\":[]"));
        assertTrue(empty.body().contains("\"locations\":[]"));
        var valid = submit("Ada", "ada@example.test", "MERN Stack", "Chennai");
        assertEquals(201, valid.statusCode());
        assertEquals("http://127.0.0.1:5173", valid.headers().firstValue("Access-Control-Allow-Origin").orElseThrow());
        assertEquals(400, submit("", "ada@example.test", "MERN Stack", "Chennai").statusCode());
        assertEquals(400, submit("Ada", "invalid", "MERN Stack", "Chennai").statusCode());
        assertEquals(400, submit("Ada", "ada@example.test", "Unknown", "Chennai").statusCode());
        assertEquals(400, submit("Ada", "ada@example.test", "MERN Stack", " ").statusCode());
        assertEquals(Map.of("NAME", "Ada", "EMAIL", "ada@example.test", "COURSE", "MERN Stack", "LOCATION", "Chennai"),
            db.queryForMap("SELECT name, email, course, location FROM registrations"));
        assertEquals(201, submit("Lee", "lee@example.test", "MERN Stack", "Chennai").statusCode());
        var counts = summary();
        assertEquals(200, counts.statusCode());
        assertEquals("no-store", counts.headers().firstValue("Cache-Control").orElseThrow());
        assertTrue(counts.body().contains("{\"label\":\"MERN Stack\",\"count\":2}"));
        assertTrue(counts.body().contains("{\"label\":\"Chennai\",\"count\":2}"));
        assertFalse(counts.body().contains("example.test"));
    }

    private HttpResponse<String> summary() throws Exception {
        var request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/api/registrations"))
            .header("Origin", "http://127.0.0.1:5173").build();
        return client.send(request, HttpResponse.BodyHandlers.ofString());
    }

    private HttpResponse<String> submit(String name, String email, String course, String location) throws Exception {
        var request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/api/registrations"))
            .header("Content-Type", "application/json")
            .header("Origin", "http://127.0.0.1:5173")
            .POST(HttpRequest.BodyPublishers.ofString("""
                {"name":"%s","email":"%s","course":"%s","location":"%s"}
                """.formatted(name, email, course, location))).build();
        return client.send(request, HttpResponse.BodyHandlers.ofString());
    }
}
