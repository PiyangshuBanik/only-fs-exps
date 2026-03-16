package com.example.studentapi.response;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;
import org.springframework.http.HttpStatus;

import java.time.LocalDateTime;

/**
 * ══════════════════════════════════════════════════════════
 *  ApiResponse<T>  — Uniform JSON envelope for every response
 *  ──────────────────────────────────────────────────────────
 *  Success shape:
 *  {
 *    "success"   : true,
 *    "status"    : 200,
 *    "message"   : "Student retrieved successfully",
 *    "data"      : { ... },
 *    "timestamp" : "2024-03-15 10:30:00"
 *  }
 *
 *  Error shape (data is null → omitted via @JsonInclude):
 *  {
 *    "success"   : false,
 *    "status"    : 404,
 *    "message"   : "Student not found with id: 99",
 *    "timestamp" : "2024-03-15 10:30:05"
 *  }
 * ══════════════════════════════════════════════════════════
 */
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@JsonInclude(JsonInclude.Include.NON_NULL)   // omit null fields from JSON
@Schema(description = "Standard API response envelope")
public class ApiResponse<T> {

    @Schema(description = "Indicates whether the request succeeded", example = "true")
    private boolean success;

    @Schema(description = "HTTP status code", example = "200")
    private int status;

    @Schema(description = "Human-readable result message", example = "Operation completed successfully")
    private String message;

    @Schema(description = "Response payload (null on error)")
    private T data;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Schema(description = "Server timestamp of the response")
    private LocalDateTime timestamp;

    /* ── Convenience factory methods ─────────────────────── */

    /** 200 OK */
    public static <T> ApiResponse<T> success(String message, T data) {
        return ApiResponse.<T>builder()
                .success(true)
                .status(HttpStatus.OK.value())
                .message(message)
                .data(data)
                .timestamp(LocalDateTime.now())
                .build();
    }

    /** 201 Created */
    public static <T> ApiResponse<T> created(String message, T data) {
        return ApiResponse.<T>builder()
                .success(true)
                .status(HttpStatus.CREATED.value())
                .message(message)
                .data(data)
                .timestamp(LocalDateTime.now())
                .build();
    }

    /** Any error */
    public static <T> ApiResponse<T> error(HttpStatus httpStatus, String message) {
        return ApiResponse.<T>builder()
                .success(false)
                .status(httpStatus.value())
                .message(message)
                .timestamp(LocalDateTime.now())
                .build();
    }
}
