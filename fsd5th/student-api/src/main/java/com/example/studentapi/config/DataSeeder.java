package com.example.studentapi.config;

import com.example.studentapi.model.Student;
import com.example.studentapi.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDate;

/**
 * ══════════════════════════════════════════════════════════
 *  DataSeeder  — Seeds the H2 database on startup
 *  ────────────────────────────────────────────────────────
 *  Inserts 5 sample students so you can immediately test
 *  GET endpoints without manual POSTing.
 * ══════════════════════════════════════════════════════════
 */
@Configuration
@RequiredArgsConstructor
@Slf4j
public class DataSeeder {

    @Bean
    CommandLineRunner seedDatabase(StudentRepository repo) {
        return args -> {
            if (repo.count() > 0) {
                log.info("Database already contains data – skipping seed.");
                return;
            }

            log.info("Seeding database with sample students …");

            repo.save(Student.builder()
                    .firstName("Alice").lastName("Johnson")
                    .email("alice.johnson@university.edu")
                    .phone("9876543210")
                    .dateOfBirth(LocalDate.of(2001, 5, 15))
                    .department("Computer Science")
                    .enrollmentYear(2022)
                    .gpa(3.95)
                    .build());

            repo.save(Student.builder()
                    .firstName("Bob").lastName("Smith")
                    .email("bob.smith@university.edu")
                    .phone("8765432109")
                    .dateOfBirth(LocalDate.of(2000, 8, 22))
                    .department("Mechanical Engineering")
                    .enrollmentYear(2021)
                    .gpa(3.40)
                    .build());

            repo.save(Student.builder()
                    .firstName("Carol").lastName("Williams")
                    .email("carol.williams@university.edu")
                    .phone("7654321098")
                    .dateOfBirth(LocalDate.of(2002, 1, 10))
                    .department("Computer Science")
                    .enrollmentYear(2023)
                    .gpa(3.78)
                    .build());

            repo.save(Student.builder()
                    .firstName("David").lastName("Brown")
                    .email("david.brown@university.edu")
                    .phone("6543210987")
                    .dateOfBirth(LocalDate.of(1999, 11, 3))
                    .department("Physics")
                    .enrollmentYear(2020)
                    .gpa(2.85)
                    .build());

            repo.save(Student.builder()
                    .firstName("Eva").lastName("Davis")
                    .email("eva.davis@university.edu")
                    .phone("5432109876")
                    .dateOfBirth(LocalDate.of(2001, 7, 19))
                    .department("Mathematics")
                    .enrollmentYear(2022)
                    .gpa(3.60)
                    .build());

            log.info("✅ Seeded {} students into the database.", repo.count());
        };
    }
}
