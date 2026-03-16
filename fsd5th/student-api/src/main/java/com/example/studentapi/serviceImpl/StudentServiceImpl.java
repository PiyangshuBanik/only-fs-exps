package com.example.studentapi.serviceImpl;

import com.example.studentapi.dto.StudentRequestDTO;
import com.example.studentapi.dto.StudentResponseDTO;
import com.example.studentapi.exception.DuplicateResourceException;
import com.example.studentapi.exception.ResourceNotFoundException;
import com.example.studentapi.model.Student;
import com.example.studentapi.repository.StudentRepository;
import com.example.studentapi.service.StudentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * ══════════════════════════════════════════════════════════════
 *  StudentServiceImpl  — Business Logic Layer
 *  ────────────────────────────────────────────────────────────
 *  Responsibilities:
 *   1. Validate business rules (e.g., email uniqueness)
 *   2. Map between DTOs ↔ JPA entities
 *   3. Delegate persistence to StudentRepository
 *   4. Throw domain exceptions on failures
 *
 *  All public write methods are @Transactional to ensure
 *  atomicity; reads use readOnly=true for optimisation.
 * ══════════════════════════════════════════════════════════════
 */
@Service
@RequiredArgsConstructor   // Lombok: injects final fields via constructor
@Slf4j
@Transactional
public class StudentServiceImpl implements StudentService {

    private final StudentRepository studentRepository;

    /* ═══════════════════════════════════════════════
       CREATE
    ═══════════════════════════════════════════════ */
    @Override
    public StudentResponseDTO createStudent(StudentRequestDTO dto) {
        log.debug("Creating student with email: {}", dto.getEmail());

        // ── Business rule: email must be unique ──────────────
        if (studentRepository.existsByEmail(dto.getEmail())) {
            throw new DuplicateResourceException("Student", "email", dto.getEmail());
        }

        Student student = mapToEntity(dto);
        Student saved   = studentRepository.save(student);

        log.info("Student created successfully with id: {}", saved.getId());
        return mapToResponseDTO(saved);
    }

    /* ═══════════════════════════════════════════════
       READ — All
    ═══════════════════════════════════════════════ */
    @Override
    @Transactional(readOnly = true)
    public List<StudentResponseDTO> getAllStudents() {
        log.debug("Fetching all students");
        return studentRepository.findAll()
                                .stream()
                                .map(this::mapToResponseDTO)
                                .toList();
    }

    /* ═══════════════════════════════════════════════
       READ — By ID
    ═══════════════════════════════════════════════ */
    @Override
    @Transactional(readOnly = true)
    public StudentResponseDTO getStudentById(Long id) {
        log.debug("Fetching student with id: {}", id);
        Student student = findOrThrow(id);
        return mapToResponseDTO(student);
    }

    /* ═══════════════════════════════════════════════
       READ — By Email
    ═══════════════════════════════════════════════ */
    @Override
    @Transactional(readOnly = true)
    public StudentResponseDTO getStudentByEmail(String email) {
        log.debug("Fetching student with email: {}", email);
        Student student = studentRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Student", "email", email));
        return mapToResponseDTO(student);
    }

    /* ═══════════════════════════════════════════════
       SEARCH — Keyword
    ═══════════════════════════════════════════════ */
    @Override
    @Transactional(readOnly = true)
    public List<StudentResponseDTO> searchStudents(String keyword) {
        log.debug("Searching students with keyword: {}", keyword);
        return studentRepository.searchByKeyword(keyword)
                                .stream()
                                .map(this::mapToResponseDTO)
                                .toList();
    }

    /* ═══════════════════════════════════════════════
       READ — By Department
    ═══════════════════════════════════════════════ */
    @Override
    @Transactional(readOnly = true)
    public List<StudentResponseDTO> getStudentsByDepartment(String department) {
        log.debug("Fetching students in department: {}", department);
        return studentRepository.findByDepartmentIgnoreCase(department)
                                .stream()
                                .map(this::mapToResponseDTO)
                                .toList();
    }

    /* ═══════════════════════════════════════════════
       READ — By Minimum GPA
    ═══════════════════════════════════════════════ */
    @Override
    @Transactional(readOnly = true)
    public List<StudentResponseDTO> getStudentsByMinGpa(Double minGpa) {
        if (minGpa < 0.0 || minGpa > 4.0) {
            throw new IllegalArgumentException("GPA threshold must be between 0.0 and 4.0");
        }
        return studentRepository.findByGpaGreaterThanEqual(minGpa)
                                .stream()
                                .map(this::mapToResponseDTO)
                                .toList();
    }

    /* ═══════════════════════════════════════════════
       FULL UPDATE  (PUT)
    ═══════════════════════════════════════════════ */
    @Override
    public StudentResponseDTO updateStudent(Long id, StudentRequestDTO dto) {
        log.debug("Updating student id: {}", id);

        Student existing = findOrThrow(id);

        // Check email clash only if it changed
        if (!existing.getEmail().equalsIgnoreCase(dto.getEmail())
                && studentRepository.existsByEmailAndIdNot(dto.getEmail(), id)) {
            throw new DuplicateResourceException("Student", "email", dto.getEmail());
        }

        // Replace ALL fields
        existing.setFirstName(dto.getFirstName());
        existing.setLastName(dto.getLastName());
        existing.setEmail(dto.getEmail());
        existing.setPhone(dto.getPhone());
        existing.setDateOfBirth(dto.getDateOfBirth());
        existing.setDepartment(dto.getDepartment());
        existing.setEnrollmentYear(dto.getEnrollmentYear());
        existing.setGpa(dto.getGpa());

        Student updated = studentRepository.save(existing);
        log.info("Student id: {} updated successfully", id);
        return mapToResponseDTO(updated);
    }

    /* ═══════════════════════════════════════════════
       PARTIAL UPDATE  (PATCH)
    ═══════════════════════════════════════════════ */
    @Override
    public StudentResponseDTO partialUpdateStudent(Long id, StudentRequestDTO dto) {
        log.debug("Partial update for student id: {}", id);

        Student existing = findOrThrow(id);

        // Only apply non-null fields from DTO ─────────────────
        if (dto.getFirstName()      != null) existing.setFirstName(dto.getFirstName());
        if (dto.getLastName()       != null) existing.setLastName(dto.getLastName());
        if (dto.getPhone()          != null) existing.setPhone(dto.getPhone());
        if (dto.getDateOfBirth()    != null) existing.setDateOfBirth(dto.getDateOfBirth());
        if (dto.getDepartment()     != null) existing.setDepartment(dto.getDepartment());
        if (dto.getEnrollmentYear() != null) existing.setEnrollmentYear(dto.getEnrollmentYear());
        if (dto.getGpa()            != null) existing.setGpa(dto.getGpa());

        if (dto.getEmail() != null &&
                !existing.getEmail().equalsIgnoreCase(dto.getEmail())) {
            if (studentRepository.existsByEmailAndIdNot(dto.getEmail(), id)) {
                throw new DuplicateResourceException("Student", "email", dto.getEmail());
            }
            existing.setEmail(dto.getEmail());
        }

        Student saved = studentRepository.save(existing);
        return mapToResponseDTO(saved);
    }

    /* ═══════════════════════════════════════════════
       DELETE
    ═══════════════════════════════════════════════ */
    @Override
    public void deleteStudent(Long id) {
        log.debug("Deleting student id: {}", id);
        Student student = findOrThrow(id);
        studentRepository.delete(student);
        log.info("Student id: {} deleted", id);
    }

    /* ═══════════════════════════════════════════════
       COUNT
    ═══════════════════════════════════════════════ */
    @Override
    @Transactional(readOnly = true)
    public long countStudents() {
        return studentRepository.count();
    }

    /* ═══════════════════════════════════════════════
       Private helpers
    ═══════════════════════════════════════════════ */

    /** Fetch or throw 404 */
    private Student findOrThrow(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Student", "id", id));
    }

    /** DTO → Entity mapper */
    private Student mapToEntity(StudentRequestDTO dto) {
        return Student.builder()
                .firstName(dto.getFirstName())
                .lastName(dto.getLastName())
                .email(dto.getEmail())
                .phone(dto.getPhone())
                .dateOfBirth(dto.getDateOfBirth())
                .department(dto.getDepartment())
                .enrollmentYear(dto.getEnrollmentYear())
                .gpa(dto.getGpa())
                .build();
    }

    /** Entity → ResponseDTO mapper */
    private StudentResponseDTO mapToResponseDTO(Student s) {
        return StudentResponseDTO.builder()
                .id(s.getId())
                .firstName(s.getFirstName())
                .lastName(s.getLastName())
                .fullName(s.getFirstName() + " " + s.getLastName())
                .email(s.getEmail())
                .phone(s.getPhone())
                .dateOfBirth(s.getDateOfBirth())
                .department(s.getDepartment())
                .enrollmentYear(s.getEnrollmentYear())
                .gpa(s.getGpa())
                .createdAt(s.getCreatedAt())
                .updatedAt(s.getUpdatedAt())
                .build();
    }
}
