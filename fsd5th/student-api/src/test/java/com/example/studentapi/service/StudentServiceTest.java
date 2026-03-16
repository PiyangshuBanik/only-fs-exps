package com.example.studentapi.service;

import com.example.studentapi.dto.StudentRequestDTO;
import com.example.studentapi.dto.StudentResponseDTO;
import com.example.studentapi.exception.DuplicateResourceException;
import com.example.studentapi.exception.ResourceNotFoundException;
import com.example.studentapi.model.Student;
import com.example.studentapi.repository.StudentRepository;
import com.example.studentapi.serviceImpl.StudentServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.BDDMockito.*;

/**
 * ══════════════════════════════════════════════════════════
 *  StudentServiceTest  — Unit Tests for Service Layer
 *  ────────────────────────────────────────────────────────
 *  Frameworks: JUnit 5 + Mockito + AssertJ
 *  Repository is mocked → pure business logic testing
 * ══════════════════════════════════════════════════════════
 */
@ExtendWith(MockitoExtension.class)
@DisplayName("StudentService Unit Tests")
class StudentServiceTest {

    @Mock
    private StudentRepository studentRepository;

    @InjectMocks
    private StudentServiceImpl studentService;

    private Student sampleStudent;
    private StudentRequestDTO sampleRequest;

    /* ── Fixtures ──────────────────────────────────────── */
    @BeforeEach
    void setUp() {
        sampleStudent = Student.builder()
                .id(1L)
                .firstName("Alice")
                .lastName("Johnson")
                .email("alice@university.edu")
                .phone("9876543210")
                .dateOfBirth(LocalDate.of(2001, 5, 15))
                .department("Computer Science")
                .enrollmentYear(2022)
                .gpa(3.95)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        sampleRequest = StudentRequestDTO.builder()
                .firstName("Alice")
                .lastName("Johnson")
                .email("alice@university.edu")
                .phone("9876543210")
                .dateOfBirth(LocalDate.of(2001, 5, 15))
                .department("Computer Science")
                .enrollmentYear(2022)
                .gpa(3.95)
                .build();
    }

    /* ══════ CREATE ════════════════════════════════════════ */

    @Test
    @DisplayName("createStudent: should save and return StudentResponseDTO")
    void createStudent_Success() {
        given(studentRepository.existsByEmail(anyString())).willReturn(false);
        given(studentRepository.save(any(Student.class))).willReturn(sampleStudent);

        StudentResponseDTO result = studentService.createStudent(sampleRequest);

        assertThat(result).isNotNull();
        assertThat(result.getEmail()).isEqualTo("alice@university.edu");
        assertThat(result.getFullName()).isEqualTo("Alice Johnson");
        then(studentRepository).should(times(1)).save(any(Student.class));
    }

    @Test
    @DisplayName("createStudent: should throw DuplicateResourceException on duplicate email")
    void createStudent_DuplicateEmail_Throws() {
        given(studentRepository.existsByEmail("alice@university.edu")).willReturn(true);

        assertThatThrownBy(() -> studentService.createStudent(sampleRequest))
                .isInstanceOf(DuplicateResourceException.class)
                .hasMessageContaining("alice@university.edu");

        then(studentRepository).should(never()).save(any());
    }

    /* ══════ READ ══════════════════════════════════════════ */

    @Test
    @DisplayName("getStudentById: should return student when found")
    void getStudentById_Found() {
        given(studentRepository.findById(1L)).willReturn(Optional.of(sampleStudent));

        StudentResponseDTO result = studentService.getStudentById(1L);

        assertThat(result.getId()).isEqualTo(1L);
        assertThat(result.getFirstName()).isEqualTo("Alice");
    }

    @Test
    @DisplayName("getStudentById: should throw ResourceNotFoundException when not found")
    void getStudentById_NotFound() {
        given(studentRepository.findById(99L)).willReturn(Optional.empty());

        assertThatThrownBy(() -> studentService.getStudentById(99L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("99");
    }

    @Test
    @DisplayName("getAllStudents: should return list of all students")
    void getAllStudents_ReturnsList() {
        given(studentRepository.findAll()).willReturn(List.of(sampleStudent));

        List<StudentResponseDTO> result = studentService.getAllStudents();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getEmail()).isEqualTo("alice@university.edu");
    }

    /* ══════ UPDATE ════════════════════════════════════════ */

    @Test
    @DisplayName("updateStudent: should update and return updated student")
    void updateStudent_Success() {
        given(studentRepository.findById(1L)).willReturn(Optional.of(sampleStudent));
        given(studentRepository.existsByEmailAndIdNot(anyString(), anyLong())).willReturn(false);
        given(studentRepository.save(any(Student.class))).willReturn(sampleStudent);

        StudentResponseDTO result = studentService.updateStudent(1L, sampleRequest);

        assertThat(result).isNotNull();
        assertThat(result.getId()).isEqualTo(1L);
        then(studentRepository).should().save(any(Student.class));
    }

    @Test
    @DisplayName("updateStudent: should throw DuplicateResourceException on email conflict")
    void updateStudent_EmailConflict_Throws() {
        Student other = Student.builder().id(1L).email("old@uni.edu").build();
        given(studentRepository.findById(1L)).willReturn(Optional.of(other));
        given(studentRepository.existsByEmailAndIdNot("alice@university.edu", 1L))
                .willReturn(true);

        assertThatThrownBy(() -> studentService.updateStudent(1L, sampleRequest))
                .isInstanceOf(DuplicateResourceException.class);
    }

    /* ══════ DELETE ════════════════════════════════════════ */

    @Test
    @DisplayName("deleteStudent: should delete when student exists")
    void deleteStudent_Success() {
        given(studentRepository.findById(1L)).willReturn(Optional.of(sampleStudent));
        willDoNothing().given(studentRepository).delete(sampleStudent);

        assertThatCode(() -> studentService.deleteStudent(1L))
                .doesNotThrowAnyException();

        then(studentRepository).should().delete(sampleStudent);
    }

    @Test
    @DisplayName("deleteStudent: should throw ResourceNotFoundException when not found")
    void deleteStudent_NotFound_Throws() {
        given(studentRepository.findById(99L)).willReturn(Optional.empty());

        assertThatThrownBy(() -> studentService.deleteStudent(99L))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    /* ══════ GPA Validation ════════════════════════════════ */

    @Test
    @DisplayName("getStudentsByMinGpa: should throw on invalid GPA threshold")
    void getStudentsByMinGpa_InvalidThreshold_Throws() {
        assertThatThrownBy(() -> studentService.getStudentsByMinGpa(5.0))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("GPA threshold");
    }
}
