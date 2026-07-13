package com.staj.repository;

import com.staj.entity.Enrollment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;


@Repository
public interface EnrollmentRepository extends JpaRepository<Enrollment, Integer> {

    List<Enrollment> findByStudentId(Integer studentId);

    List<Enrollment> findByCourseId(Integer courseId);

    List<Enrollment> findByCourseIdIn(List<Integer> courseIds);

    Optional<Enrollment> findByStudentIdAndCourseId(Integer studentId, Integer courseId);

    int countByStudentId(Integer studentId);

    int countByCourseId(Integer courseId);
}
