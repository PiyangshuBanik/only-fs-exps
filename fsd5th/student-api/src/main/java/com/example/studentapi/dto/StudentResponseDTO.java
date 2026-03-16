package com.example.studentapi.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * ══════════════════════════════════════════════════════
 *  StudentResponseDTO
 *  ────────────────────────────────────────────────────
 *  Returned by every endpoint – never exposes the raw
 *  JPA entity directly to the client.
 * ══════════════════════════════════════════════════════
 */
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@Schema(description = "Student data returned by the API")
public class StudentResponseDTO {

    @Schema(description = "Auto-generated unique identifier", example = "1")
    private Long id;

    @Schema(description = "First name", example = "Alice")
    private String firstName;

    @Schema(description = "Last name", example = "Johnson")
    private String lastName;

    /** Derived convenience field: firstName + " " + lastName */
    @Schema(description = "Full name (derived)", example = "Alice Johnson")
    private String fullName;

    @Schema(description = "Email address", example = "alice.johnson@university.edu")
    private String email;

    @Schema(description = "Phone number", example = "9876543210")
    private String phone;

    @JsonFormat(pattern = "yyyy-MM-dd")
    @Schema(description = "Date of birth", example = "2001-05-15")
    private LocalDate dateOfBirth;

    @Schema(description = "Department", example = "Computer Science")
    private String department;

    @Schema(description = "Enrollment year", example = "2022")
    private Integer enrollmentYear;

    @Schema(description = "GPA (0.0 – 4.0)", example = "3.75")
    private Double gpa;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Schema(description = "Record creation timestamp")
    private LocalDateTime createdAt;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Schema(description = "Record last-updated timestamp")
    private LocalDateTime updatedAt;
}
