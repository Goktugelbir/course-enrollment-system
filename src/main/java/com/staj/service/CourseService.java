package com.staj.service;

import com.staj.entity.Course;
import com.staj.repository.CourseRepository;
import com.staj.repository.TeacherRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CourseService {

    private final CourseRepository courseRepository;
    private final TeacherRepository teacherRepository;

    public Course save(Course course) {
        if (courseRepository.findByKod(course.getKod()).isPresent()) {
            throw new IllegalArgumentException("Bu koda sahip bir ders zaten var: " + course.getKod());
        }
        if (course.getTeacher() == null || !teacherRepository.existsById(course.getTeacher().getId())) {
            throw new IllegalArgumentException("Geçerli bir öğretmen belirtilmelidir");
        }
        return courseRepository.save(course);
    }

    public List<Course> getAll() {
        return courseRepository.findAll();
    }

    public Course getById(Integer id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Ders bulunamadı: " + id));
    }

    public List<Course> getByLesson(String ad) {
        return courseRepository.findByAdContainingIgnoreCase(ad);
    }

    public List<Course> getByTeacher(Integer teacherId) {
        if (!teacherRepository.existsById(teacherId)) {
            throw new IllegalArgumentException("Öğretmen bulunamadı: " + teacherId);
        }
        return courseRepository.findByTeacherId(teacherId);
    }

    public Course update(Integer id, Course updatedCourse) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Ders bulunamadı: " + id));

        if (updatedCourse.getKod() != null) {
            courseRepository.findByKod(updatedCourse.getKod())
                    .filter(existing -> !existing.getId().equals(id))
                    .ifPresent(existing -> {
                        throw new IllegalArgumentException("Bu koda sahip bir ders zaten var: " + updatedCourse.getKod());
                    });
        }
        if (updatedCourse.getTeacher() == null || !teacherRepository.existsById(updatedCourse.getTeacher().getId())) {
            throw new IllegalArgumentException("Geçerli bir öğretmen belirtilmelidir");
        }

        course.setAd(updatedCourse.getAd());
        course.setKod(updatedCourse.getKod());
        course.setKredi(updatedCourse.getKredi());
        course.setKontenjan(updatedCourse.getKontenjan());
        course.setTeacher(updatedCourse.getTeacher());
        return courseRepository.save(course);
    }

    public void delete(Integer id) {
        if (!courseRepository.existsById(id)) {
            throw new IllegalArgumentException("Ders bulunamadı: " + id);
        }
        courseRepository.deleteById(id);
    }
}
