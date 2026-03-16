package com.example.studentapi.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;
import lombok.*;

import java.time.LocalDate;

/**
 * ══════════════════════════════════════════════════════
 *  StudentRequestDTO
 *  ────────────────────────────────────────────────────
 *  Used for CREATE  (POST /api/students)
 *        and UPDATE  (PUT  /api/students/{id})
 *
 *  All @Valid annotations are enforced in the controller
 *  before the request ever reaches the service layer.
 * ══════════════════════════════════════════════════════
 */
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@Schema(description = "Payload for creating or updating a student")
public class StudentRequestDTO {

    /* ── Personal Details ──────────────────────────────── */

    @NotBlank(message = "First name is required")
    @Size(min = 2, max = 50, message = "First name must be between 2 and 50 characters")
    @Schema(description = "Student's first name", example = "Alice", requiredMode = Schema.RequiredMode.REQUIRED)
    private String firstName;

    @NotBlank(message = "Last name is required")
    @Size(min = 2, max = 50, message = "Last name must be between 2 and 50 characters")
    @Schema(description = "Student's last name", example = "Johnson", requiredMode = Schema.RequiredMode.REQUIRED)
    private String lastName;

    @NotBlank(message = "Email is required")
    @Email(message = "Email must be a valid email address")
    @Schema(description = "Student's unique email address", example = "alice.johnson@university.edu",
            requiredMode = Schema.RequiredMode.REQUIRED)
    private String email;

    @Pattern(regexp = "^[0-9]{10}$", message = "Phone must be exactly 10 digits")
    @Schema(description = "10-digit phone number (digits only)", example = "9876543210")
    private String phone;

    @Past(message = "Date of birth must be in the past")
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Schema(description = "Date of birth (yyyy-MM-dd)", example = "2001-05-15")
    private LocalDate dateOfBirth;

    /* ── Academic Details ──────────────────────────────── */

    @NotBlank(message = "Department is required")
    @Schema(description = "Department or major", example = "Computer Science",
            requiredMode = Schema.RequiredMode.REQUIRED)
    private String department;

    @Min(value = 2000, message = "Enrollment year must be 2000 or later")
    @Max(value = 2100, message = "Enrollment year must be realistic")
    @Schema(description = "Year of enrollment", example = "2022")
    private Integer enrollmentYear;

    @DecimalMin(value = "0.0", message = "GPA cannot be negative")
    @DecimalMax(value = "4.0", message = "GPA cannot exceed 4.0")
    @Schema(description = "Grade Point Average (0.0 – 4.0)", example = "3.75")
    private Double gpa;
}
