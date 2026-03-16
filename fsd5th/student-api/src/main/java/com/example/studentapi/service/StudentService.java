package com.example.studentapi.service;

import com.example.studentapi.dto.StudentRequestDTO;
import com.example.studentapi.dto.StudentResponseDTO;

import java.util.List;

/**
 * ══════════════════════════════════════════════════════════
 *  StudentService  — Service Layer Contract (Interface)
 *  ────────────────────────────────────────────────────────
 *  Defining the service as an interface + implementation:
 *   ✔ Follows the Open/Closed Principle
 *   ✔ Makes the service easy to mock in unit tests
 *   ✔ Allows swapping implementations (e.g., caching layer)
 *
 *  The controller depends ONLY on this interface.
 * ══════════════════════════════════════════════════════════
 */
public interface StudentService {

    /** Create a new student; throws DuplicateResourceException if email taken */
    StudentResponseDTO createStudent(StudentRequestDTO requestDTO);

    /** Retrieve all students */
    List<StudentResponseDTO> getAllStudents();

    /** Find student by ID; throws ResourceNotFoundException if absent */
    StudentResponseDTO getStudentById(Long id);

    /** Find student by email; throws ResourceNotFoundException if absent */
    StudentResponseDTO getStudentByEmail(String email);

    /** Search students by keyword (name or email, case-insensitive) */
    List<StudentResponseDTO> searchStudents(String keyword);

    /** Find all students in a department */
    List<StudentResponseDTO> getStudentsByDepartment(String department);

    /** Find students with GPA ≥ threshold */
    List<StudentResponseDTO> getStudentsByMinGpa(Double minGpa);

    /** Full update – replaces all fields; throws 404 if student absent */
    StudentResponseDTO updateStudent(Long id, StudentRequestDTO requestDTO);

    /**
     * Partial update – only non-null fields in the DTO are applied.
     * Convenient for PATCH semantics.
     */
    StudentResponseDTO partialUpdateStudent(Long id, StudentRequestDTO requestDTO);

    /** Delete student; throws ResourceNotFoundException if absent */
    void deleteStudent(Long id);

    /** Total number of students */
    long countStudents();
}
