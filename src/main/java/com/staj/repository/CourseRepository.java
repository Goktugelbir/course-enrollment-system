package com.staj.repository;

import com.staj.entity.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;
import java.util.List;

@Repository
public interface CourseRepository extends JpaRepository<Course, Integer> {
    Optional<Course> findByKod(String kod);
    List<Course> findByTeacherId(Integer teacherId);
    List<Course> findByAdContainingIgnoreCase(String ad);
}
