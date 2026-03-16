package com.example.studentapi.controller;

import com.example.studentapi.dto.StudentRequestDTO;
import com.example.studentapi.dto.StudentResponseDTO;
import com.example.studentapi.response.ApiResponse;
import com.example.studentapi.service.StudentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * ════════════════════════════════════════════════════════════════
 *  StudentController  — REST API Presentation Layer
 *  ──────────────────────────────────────────────────────────────
 *  Base URL : /api/students
 *
 *  ┌──────────┬────────────────────────────────┬──────────────┐
 *  │ Method   │ Endpoint                       │ Description  │
 *  ├──────────┼────────────────────────────────┼──────────────┤
 *  │ POST     │ /api/students                  │ Create       │
 *  │ GET      │ /api/students                  │ Get All      │
 *  │ GET      │ /api/students/{id}             │ Get by ID    │
 *  │ GET      │ /api/students/email/{email}    │ Get by Email │
 *  │ GET      │ /api/students/search?keyword=  │ Search       │
 *  │ GET      │ /api/students/department/{dep} │ By Dept      │
 *  │ GET      │ /api/students/gpa?min=         │ By GPA       │
 *  │ GET      │ /api/students/count            │ Count        │
 *  │ PUT      │ /api/students/{id}             │ Full Update  │
 *  │ PATCH    │ /api/students/{id}             │ Partial Upd  │
 *  │ DELETE   │ /api/students/{id}             │ Delete       │
 *  └──────────┴────────────────────────────────┴──────────────┘
 *
 *  All responses are wrapped in ApiResponse<T>.
 *  Input is validated via @Valid before entering the service.
 * ════════════════════════════════════════════════════════════════
 */
@RestController
@RequestMapping("/api/students")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Student Management",
     description = "Full CRUD REST API for managing university students")
public class StudentController {

    private final StudentService studentService;

    /* ════════════════════════════════════════════
       POST  /api/students  → 201 Created
    ════════════════════════════════════════════ */
    @PostMapping
    @Operation(
        summary     = "Create a new student",
        description = "Registers a new student. Email must be unique. Returns 201 with the created student."
    )
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(
            responseCode = "201", description = "Student created successfully",
            content = @Content(schema = @Schema(implementation = ApiResponse.class))),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(
            responseCode = "400", description = "Validation error – check 'data' field for details"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(
            responseCode = "409", description = "Email already exists")
    })
    public ResponseEntity<ApiResponse<StudentResponseDTO>> createStudent(
            @Valid @RequestBody StudentRequestDTO requestDTO) {

        log.info("POST /api/students — email: {}", requestDTO.getEmail());

        StudentResponseDTO created = studentService.createStudent(requestDTO);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.created("Student created successfully", created));
    }

    /* ════════════════════════════════════════════
       GET  /api/students  → 200 OK
    ════════════════════════════════════════════ */
    @GetMapping
    @Operation(
        summary     = "Retrieve all students",
        description = "Returns a list of all students in the database."
    )
    @io.swagger.v3.oas.annotations.responses.ApiResponse(
        responseCode = "200", description = "List retrieved successfully")
    public ResponseEntity<ApiResponse<List<StudentResponseDTO>>> getAllStudents() {

        log.info("GET /api/students");

        List<StudentResponseDTO> students = studentService.getAllStudents();

        return ResponseEntity.ok(
                ApiResponse.success("Students retrieved successfully", students));
    }

    /* ════════════════════════════════════════════
       GET  /api/students/{id}  → 200 / 404
    ════════════════════════════════════════════ */
    @GetMapping("/{id}")
    @Operation(
        summary     = "Get student by ID",
        description = "Returns a single student matching the given ID."
    )
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(
            responseCode = "200", description = "Student found"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(
            responseCode = "404", description = "Student not found")
    })
    public ResponseEntity<ApiResponse<StudentResponseDTO>> getStudentById(
            @Parameter(description = "Unique student ID", example = "1")
            @PathVariable Long id) {

        log.info("GET /api/students/{}", id);

        StudentResponseDTO student = studentService.getStudentById(id);

        return ResponseEntity.ok(
                ApiResponse.success("Student retrieved successfully", student));
    }

    /* ════════════════════════════════════════════
       GET  /api/students/email/{email}
    ════════════════════════════════════════════ */
    @GetMapping("/email/{email}")
    @Operation(summary = "Get student by email")
    public ResponseEntity<ApiResponse<StudentResponseDTO>> getStudentByEmail(
            @Parameter(description = "Student email address",
                       example     = "alice.johnson@university.edu")
            @PathVariable String email) {

        log.info("GET /api/students/email/{}", email);

        return ResponseEntity.ok(
                ApiResponse.success("Student retrieved successfully",
                        studentService.getStudentByEmail(email)));
    }

    /* ════════════════════════════════════════════
       GET  /api/students/search?keyword=alice
    ════════════════════════════════════════════ */
    @GetMapping("/search")
    @Operation(
        summary     = "Search students",
        description = "Case-insensitive keyword search across first name, last name and email."
    )
    public ResponseEntity<ApiResponse<List<StudentResponseDTO>>> searchStudents(
            @Parameter(description = "Search keyword", example = "alice")
            @RequestParam String keyword) {

        log.info("GET /api/students/search?keyword={}", keyword);

        return ResponseEntity.ok(
                ApiResponse.success("Search completed",
                        studentService.searchStudents(keyword)));
    }

    /* ════════════════════════════════════════════
       GET  /api/students/department/{dept}
    ════════════════════════════════════════════ */
    @GetMapping("/department/{department}")
    @Operation(summary = "Get students by department")
    public ResponseEntity<ApiResponse<List<StudentResponseDTO>>> getByDepartment(
            @Parameter(description = "Department name", example = "Computer Science")
            @PathVariable String department) {

        log.info("GET /api/students/department/{}", department);

        return ResponseEntity.ok(
                ApiResponse.success("Students retrieved successfully",
                        studentService.getStudentsByDepartment(department)));
    }

    /* ════════════════════════════════════════════
       GET  /api/students/gpa?min=3.5
    ════════════════════════════════════════════ */
    @GetMapping("/gpa")
    @Operation(
        summary     = "Get students by minimum GPA",
        description = "Returns students whose GPA is ≥ the given minimum (0.0 – 4.0)."
    )
    public ResponseEntity<ApiResponse<List<StudentResponseDTO>>> getByMinGpa(
            @Parameter(description = "Minimum GPA threshold", example = "3.5")
            @RequestParam Double min) {

        log.info("GET /api/students/gpa?min={}", min);

        return ResponseEntity.ok(
                ApiResponse.success("Students retrieved successfully",
                        studentService.getStudentsByMinGpa(min)));
    }

    /* ════════════════════════════════════════════
       GET  /api/students/count
    ════════════════════════════════════════════ */
    @GetMapping("/count")
    @Operation(summary = "Count total students")
    public ResponseEntity<ApiResponse<Long>> countStudents() {
        return ResponseEntity.ok(
                ApiResponse.success("Total student count", studentService.countStudents()));
    }

    /* ════════════════════════════════════════════
       PUT  /api/students/{id}  → 200 / 404 / 409
    ════════════════════════════════════════════ */
    @PutMapping("/{id}")
    @Operation(
        summary     = "Full update – replace all fields",
        description = "Replaces every field of the student. All required fields must be provided."
    )
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(
            responseCode = "200", description = "Student updated"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(
            responseCode = "404", description = "Student not found"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(
            responseCode = "409", description = "New email already in use")
    })
    public ResponseEntity<ApiResponse<StudentResponseDTO>> updateStudent(
            @Parameter(description = "Student ID", example = "1")
            @PathVariable Long id,
            @Valid @RequestBody StudentRequestDTO requestDTO) {

        log.info("PUT /api/students/{}", id);

        StudentResponseDTO updated = studentService.updateStudent(id, requestDTO);

        return ResponseEntity.ok(
                ApiResponse.success("Student updated successfully", updated));
    }

    /* ════════════════════════════════════════════
       PATCH  /api/students/{id}  → 200 / 404
    ════════════════════════════════════════════ */
    @PatchMapping("/{id}")
    @Operation(
        summary     = "Partial update – change only provided fields",
        description = "Only non-null fields in the request body are applied. Useful for updating a single field."
    )
    public ResponseEntity<ApiResponse<StudentResponseDTO>> partialUpdateStudent(
            @Parameter(description = "Student ID", example = "1")
            @PathVariable Long id,
            @RequestBody StudentRequestDTO requestDTO) {   // no @Valid for PATCH

        log.info("PATCH /api/students/{}", id);

        StudentResponseDTO updated = studentService.partialUpdateStudent(id, requestDTO);

        return ResponseEntity.ok(
                ApiResponse.success("Student partially updated", updated));
    }

    /* ════════════════════════════════════════════
       DELETE  /api/students/{id}  → 200 / 404
    ════════════════════════════════════════════ */
    @DeleteMapping("/{id}")
    @Operation(
        summary     = "Delete a student",
        description = "Permanently deletes the student with the specified ID."
    )
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(
            responseCode = "200", description = "Student deleted"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(
            responseCode = "404", description = "Student not found")
    })
    public ResponseEntity<ApiResponse<Void>> deleteStudent(
            @Parameter(description = "Student ID to delete", example = "1")
            @PathVariable Long id) {

        log.info("DELETE /api/students/{}", id);

        studentService.deleteStudent(id);

        return ResponseEntity.ok(
                ApiResponse.success("Student deleted successfully", null));
    }
}
