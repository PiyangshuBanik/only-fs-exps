package com.example.studentapi;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * ╔══════════════════════════════════════════════════════════╗
 *  Student REST API — Entry Point
 *  ─────────────────────────────────────────────────────────
 *  Demonstrates:
 *   • Layered Architecture  (Controller → Service → Repository)
 *   • Full CRUD             (Create / Read / Update / Delete)
 *   • Bean Validation       (@Valid, constraint annotations)
 *   • Global Exception Handling  (@RestControllerAdvice)
 *   • Swagger / OpenAPI 3   (http://localhost:8080/swagger-ui.html)
 *   • H2 Console            (http://localhost:8080/h2-console)
 * ╚══════════════════════════════════════════════════════════╝
 */
@SpringBootApplication
public class StudentApiApplication {

    public static void main(String[] args) {
        SpringApplication.run(StudentApiApplication.class, args);
    }
}
