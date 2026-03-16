package com.example.studentapi.controller;

import com.example.studentapi.dto.StudentRequestDTO;
import com.example.studentapi.dto.StudentResponseDTO;
import com.example.studentapi.exception.GlobalExceptionHandler;
import com.example.studentapi.exception.ResourceNotFoundException;
import com.example.studentapi.service.StudentService;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.LocalDate;
import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.BDDMockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * ══════════════════════════════════════════════════════════
 *  StudentControllerTest  — Unit Tests for Controller Layer
 *  ────────────────────────────────────────────────────────
 *  Uses MockMvc (standalone) with mocked StudentService.
 *  Tests HTTP status codes, response body structure,
 *  and validation behavior.
 * ══════════════════════════════════════════════════════════
 */
@ExtendWith(MockitoExtension.class)
@DisplayName("StudentController Unit Tests")
class StudentControllerTest {

    private MockMvc mockMvc;
    private ObjectMapper objectMapper;

    @Mock
    private StudentService studentService;

    @InjectMocks
    private StudentController studentController;

    private StudentResponseDTO sampleResponse;
    private StudentRequestDTO validRequest;

    @BeforeEach
    void setUp() {
        // ── Stand-alone MockMvc with GlobalExceptionHandler wired ──
        mockMvc = MockMvcBuilders
                .standaloneSetup(studentController)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();

        objectMapper = new ObjectMapper();
        objectMapper.registerModule(new JavaTimeModule());

        sampleResponse = StudentResponseDTO.builder()
                .id(1L)
                .firstName("Alice").lastName("Johnson")
                .fullName("Alice Johnson")
                .email("alice@university.edu")
                .phone("9876543210")
                .dateOfBirth(LocalDate.of(2001, 5, 15))
                .department("Computer Science")
                .enrollmentYear(2022)
                .gpa(3.95)
                .build();

        validRequest = StudentRequestDTO.builder()
                .firstName("Alice").lastName("Johnson")
                .email("alice@university.edu")
                .phone("9876543210")
                .dateOfBirth(LocalDate.of(2001, 5, 15))
                .department("Computer Science")
                .enrollmentYear(2022)
                .gpa(3.95)
                .build();
    }

    /* ══ POST /api/students ══════════════════════════════════ */

    @Test
    @DisplayName("POST /api/students → 201 Created")
    void createStudent_Returns201() throws Exception {
        given(studentService.createStudent(any())).willReturn(sampleResponse);

        mockMvc.perform(post("/api/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validRequest)))
               .andDo(print())
               .andExpect(status().isCreated())
               .andExpect(jsonPath("$.success").value(true))
               .andExpect(jsonPath("$.status").value(201))
               .andExpect(jsonPath("$.data.email").value("alice@university.edu"))
               .andExpect(jsonPath("$.data.fullName").value("Alice Johnson"));
    }

    @Test
    @DisplayName("POST /api/students → 400 when firstName is blank")
    void createStudent_BlankFirstName_Returns400() throws Exception {
        StudentRequestDTO invalid = StudentRequestDTO.builder()
                .firstName("")              // ← violates @NotBlank
                .lastName("Johnson")
                .email("alice@university.edu")
                .department("CS")
                .build();

        mockMvc.perform(post("/api/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalid)))
               .andExpect(status().isBadRequest())
               .andExpect(jsonPath("$.success").value(false))
               .andExpect(jsonPath("$.data.firstName").exists());  // field error map
    }

    @Test
    @DisplayName("POST /api/students → 400 when email format is invalid")
    void createStudent_InvalidEmail_Returns400() throws Exception {
        StudentRequestDTO invalid = StudentRequestDTO.builder()
                .firstName("Alice").lastName("Johnson")
                .email("not-an-email")    // ← violates @Email
                .department("CS")
                .build();

        mockMvc.perform(post("/api/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalid)))
               .andExpect(status().isBadRequest())
               .andExpect(jsonPath("$.data.email").exists());
    }

    /* ══ GET /api/students ═══════════════════════════════════ */

    @Test
    @DisplayName("GET /api/students → 200 with list")
    void getAllStudents_Returns200() throws Exception {
        given(studentService.getAllStudents()).willReturn(List.of(sampleResponse));

        mockMvc.perform(get("/api/students"))
               .andExpect(status().isOk())
               .andExpect(jsonPath("$.success").value(true))
               .andExpect(jsonPath("$.data.length()").value(1))
               .andExpect(jsonPath("$.data[0].email").value("alice@university.edu"));
    }

    /* ══ GET /api/students/{id} ══════════════════════════════ */

    @Test
    @DisplayName("GET /api/students/1 → 200 with student")
    void getStudentById_Returns200() throws Exception {
        given(studentService.getStudentById(1L)).willReturn(sampleResponse);

        mockMvc.perform(get("/api/students/1"))
               .andExpect(status().isOk())
               .andExpect(jsonPath("$.data.id").value(1))
               .andExpect(jsonPath("$.data.firstName").value("Alice"));
    }

    @Test
    @DisplayName("GET /api/students/99 → 404 when not found")
    void getStudentById_NotFound_Returns404() throws Exception {
        given(studentService.getStudentById(99L))
                .willThrow(new ResourceNotFoundException("Student", "id", 99L));

        mockMvc.perform(get("/api/students/99"))
               .andExpect(status().isNotFound())
               .andExpect(jsonPath("$.success").value(false))
               .andExpect(jsonPath("$.status").value(404));
    }

    /* ══ PUT /api/students/{id} ══════════════════════════════ */

    @Test
    @DisplayName("PUT /api/students/1 → 200 updated")
    void updateStudent_Returns200() throws Exception {
        given(studentService.updateStudent(eq(1L), any())).willReturn(sampleResponse);

        mockMvc.perform(put("/api/students/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validRequest)))
               .andExpect(status().isOk())
               .andExpect(jsonPath("$.data.id").value(1));
    }

    /* ══ DELETE /api/students/{id} ═══════════════════════════ */

    @Test
    @DisplayName("DELETE /api/students/1 → 200 deleted")
    void deleteStudent_Returns200() throws Exception {
        willDoNothing().given(studentService).deleteStudent(1L);

        mockMvc.perform(delete("/api/students/1"))
               .andExpect(status().isOk())
               .andExpect(jsonPath("$.success").value(true))
               .andExpect(jsonPath("$.message").value("Student deleted successfully"));
    }

    @Test
    @DisplayName("DELETE /api/students/99 → 404 not found")
    void deleteStudent_NotFound_Returns404() throws Exception {
        willThrow(new ResourceNotFoundException("Student", "id", 99L))
                .given(studentService).deleteStudent(99L);

        mockMvc.perform(delete("/api/students/99"))
               .andExpect(status().isNotFound());
    }
}
