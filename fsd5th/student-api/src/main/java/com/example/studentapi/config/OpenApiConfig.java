package com.example.studentapi.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

/**
 * ══════════════════════════════════════════════════════════
 *  OpenApiConfig  — Swagger / OpenAPI 3 Metadata
 *  ────────────────────────────────────────────────────────
 *  Swagger UI:  http://localhost:8080/swagger-ui.html
 *  Raw JSON:    http://localhost:8080/api-docs
 * ══════════════════════════════════════════════════════════
 */
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("🎓 Student Management REST API")
                        .description("""
                                A fully-featured RESTful API built with Spring Boot 3.
                                
                                **Features:**
                                - Complete CRUD operations for Student entity
                                - Layered architecture (Controller → Service → Repository)
                                - Bean Validation with @Valid
                                - Global Exception Handling with uniform error responses
                                - H2 In-Memory Database (accessible at /h2-console)
                                - OpenAPI 3 documentation (this page)
                                
                                **Base URL:** `http://localhost:8080/api/students`
                                """)
                        .version("v1.0.0")
                        .contact(new Contact()
                                .name("API Developer")
                                .email("dev@university.edu")
                                .url("https://github.com/example/student-api"))
                        .license(new License()
                                .name("MIT License")
                                .url("https://opensource.org/licenses/MIT")))
                .servers(List.of(
                        new Server().url("http://localhost:8080").description("Local Development"),
                        new Server().url("https://api.university.edu").description("Production")));
    }
}
