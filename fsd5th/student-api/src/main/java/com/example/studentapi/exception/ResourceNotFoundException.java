package com.example.studentapi.exception;

/**
 * ══════════════════════════════════════════════════════════
 *  ResourceNotFoundException
 *  ──────────────────────────────────────────────────────────
 *  Thrown when a requested Student (or any entity) cannot be
 *  found in the database.
 *
 *  The @RestControllerAdvice handler converts this to
 *  HTTP 404 Not Found automatically.
 * ══════════════════════════════════════════════════════════
 */
public class ResourceNotFoundException extends RuntimeException {

    private final String resourceName;
    private final String fieldName;
    private final Object fieldValue;

    public ResourceNotFoundException(String resourceName,
                                     String fieldName,
                                     Object fieldValue) {
        super(String.format("%s not found with %s: '%s'",
                resourceName, fieldName, fieldValue));
        this.resourceName = resourceName;
        this.fieldName    = fieldName;
        this.fieldValue   = fieldValue;
    }

    /* ── Getters ──────────────────────────────────────────── */
    public String getResourceName() { return resourceName; }
    public String getFieldName()    { return fieldName;    }
    public Object getFieldValue()   { return fieldValue;   }
}
