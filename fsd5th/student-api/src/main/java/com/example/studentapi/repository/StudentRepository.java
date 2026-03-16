package com.example.studentapi.repository;

import com.example.studentapi.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * ══════════════════════════════════════════════════════════
 *  StudentRepository
 *  ────────────────────────────────────────────────────────
 *  Extends JpaRepository to inherit standard CRUD methods:
 *
 *   save(S)           → INSERT / UPDATE
 *   findById(id)      → SELECT WHERE id = ?
 *   findAll()         → SELECT *
 *   deleteById(id)    → DELETE WHERE id = ?
 *   existsById(id)    → COUNT WHERE id = ?
 *   count()           → SELECT COUNT(*)
 *
 *  Custom queries are added below using:
 *   • Derived method names  (Spring generates SQL automatically)
 *   • @Query with JPQL      (hand-written queries)
 * ══════════════════════════════════════════════════════════
 */
@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {

    /* ── Derived Query Methods ────────────────────────────── */

    /** Check email uniqueness before save */
    boolean existsByEmail(String email);

    /** Check email uniqueness on update (exclude current record) */
    boolean existsByEmailAndIdNot(String email, Long id);

    /** Find by exact email */
    Optional<Student> findByEmail(String email);

    /** Case-insensitive partial match on department */
    List<Student> findByDepartmentIgnoreCase(String department);

    /** Find students with GPA ≥ given threshold */
    List<Student> findByGpaGreaterThanEqual(Double minGpa);

    /** Find by enrollment year */
    List<Student> findByEnrollmentYear(Integer year);

    /* ── JPQL Queries ─────────────────────────────────────── */

    /**
     * Search by first name OR last name OR email (case-insensitive).
     * Useful for a simple "search bar" endpoint.
     */
    @Query("""
           SELECT s FROM Student s
           WHERE LOWER(s.firstName) LIKE LOWER(CONCAT('%', :keyword, '%'))
              OR LOWER(s.lastName)  LIKE LOWER(CONCAT('%', :keyword, '%'))
              OR LOWER(s.email)     LIKE LOWER(CONCAT('%', :keyword, '%'))
           """)
    List<Student> searchByKeyword(@Param("keyword") String keyword);

    /**
     * Find top-N students in a department ordered by GPA descending.
     */
    @Query("""
           SELECT s FROM Student s
           WHERE LOWER(s.department) = LOWER(:dept)
           ORDER BY s.gpa DESC
           """)
    List<Student> findTopStudentsByDepartment(@Param("dept") String department);
}
