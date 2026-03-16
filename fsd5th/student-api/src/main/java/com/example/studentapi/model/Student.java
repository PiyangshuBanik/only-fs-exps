package com.example.studentapi.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * ═══════════════════════════════════════════════════════
 *  Student — JPA Entity  (maps to "students" table)
 * ═══════════════════════════════════════════════════════
 *
 *  Field constraints (also validated at DTO level):
 *    • id          – auto-generated primary key
 *    • firstName   – 2-50 chars, not blank
 *    • lastName    – 2-50 chars, not blank
 *    • email       – valid email format, unique
 *    • phone       – 10-digit numeric string
 *    • dateOfBirth – must be in the past
 *    • department  – not blank
 *    • gpa         – 0.0 – 4.0
 *    • createdAt   – auto-set on persist
 *    • updatedAt   – auto-set on update
 */
@Entity
@Table(name = "students",
       uniqueConstraints = @UniqueConstraint(
               columnNames = "email",
               name        = "uk_student_email"))
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@ToString
public class Student {

    /* ── Primary Key ──────────────────────────────────────── */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /* ── Personal Details ─────────────────────────────────── */
    @Column(name = "first_name", nullable = false, length = 50)
    private String firstName;

    @Column(name = "last_name", nullable = false, length = 50)
    private String lastName;

    @Column(nullable = false, unique = true, length = 100)
    private String email;

    @Column(length = 15)
    private String phone;

    @Column(name = "date_of_birth")
    private LocalDate dateOfBirth;

    /* ── Academic Details ─────────────────────────────────── */
    @Column(length = 100)
    private String department;

    @Column(name = "enrollment_year")
    private Integer enrollmentYear;

    @Column(precision = 3)
    private Double gpa;

    /* ── Audit Fields ─────────────────────────────────────── */
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
