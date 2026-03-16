package com.example.studentapi.exception;

import com.example.studentapi.response.ApiResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import java.util.HashMap;
import java.util.Map;

/**
 * ══════════════════════════════════════════════════════════════
 *  GlobalExceptionHandler  — Single point of truth for errors
 *  ────────────────────────────────────────────────────────────
 *  Every exception is caught here, logged, and mapped to a
 *  proper HTTP status code + uniform ApiResponse envelope.
 *
 *  Handled exceptions:
 *  ┌───────────────────────────────────────┬──────────────────┐
 *  │ Exception                             │ HTTP Status      │
 *  ├───────────────────────────────────────┼──────────────────┤
 *  │ ResourceNotFoundException             │ 404 Not Found    │
 *  │ DuplicateResourceException            │ 409 Conflict     │
 *  │ MethodArgumentNotValidException       │ 400 Bad Request  │
 *  │ MethodArgumentTypeMismatchException   │ 400 Bad Request  │
 *  │ IllegalArgumentException              │ 400 Bad Request  │
 *  │ Exception (catch-all)                 │ 500 Server Error │
 *  └───────────────────────────────────────┴──────────────────┘
 * ══════════════════════════════════════════════════════════════
 */
@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    /* ── 1. Resource Not Found ──────────────────────────────────── */
    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ApiResponse<Void>> handleResourceNotFound(
            ResourceNotFoundException ex) {

        log.warn("Resource not found: {}", ex.getMessage());

        return ResponseEntity
                .status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error(HttpStatus.NOT_FOUND, ex.getMessage()));
    }

    /* ── 2. Duplicate / Conflict ────────────────────────────────── */
    @ExceptionHandler(DuplicateResourceException.class)
    public ResponseEntity<ApiResponse<Void>> handleDuplicateResource(
            DuplicateResourceException ex) {

        log.warn("Duplicate resource: {}", ex.getMessage());

        return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .body(ApiResponse.error(HttpStatus.CONFLICT, ex.getMessage()));
    }

    /* ── 3. Bean Validation failures (@Valid) ───────────────────── */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Map<String, String>>> handleValidationErrors(
            MethodArgumentNotValidException ex) {

        Map<String, String> fieldErrors = new HashMap<>();

        ex.getBindingResult()
          .getAllErrors()
          .forEach(error -> {
              String field   = ((FieldError) error).getField();
              String message = error.getDefaultMessage();
              fieldErrors.put(field, message);
          });

        log.warn("Validation failed: {}", fieldErrors);

        ApiResponse<Map<String, String>> response = ApiResponse.<Map<String, String>>builder()
                .success(false)
                .status(HttpStatus.BAD_REQUEST.value())
                .message("Validation failed. Please fix the highlighted fields.")
                .data(fieldErrors)          // field → errorMessage map
                .build();

        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    /* ── 4. Type mismatch in path/query params ──────────────────── */
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ApiResponse<Void>> handleTypeMismatch(
            MethodArgumentTypeMismatchException ex) {

        String msg = String.format(
                "Parameter '%s' should be of type %s",
                ex.getName(),
                ex.getRequiredType() != null ? ex.getRequiredType().getSimpleName() : "unknown");

        log.warn("Type mismatch: {}", msg);

        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.error(HttpStatus.BAD_REQUEST, msg));
    }

    /* ── 5. Illegal argument ────────────────────────────────────── */
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ApiResponse<Void>> handleIllegalArgument(
            IllegalArgumentException ex) {

        log.warn("Illegal argument: {}", ex.getMessage());

        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.error(HttpStatus.BAD_REQUEST, ex.getMessage()));
    }

    /* ── 6. Catch-all ───────────────────────────────────────────── */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleAllOtherExceptions(Exception ex) {

        log.error("Unexpected error occurred", ex);

        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponse.error(
                        HttpStatus.INTERNAL_SERVER_ERROR,
                        "An unexpected error occurred. Please try again later."));
    }
}
