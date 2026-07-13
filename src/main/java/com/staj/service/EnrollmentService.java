package com.staj.service;

import com.staj.entity.Course;
import com.staj.entity.Enrollment;
import com.staj.entity.Student;
import com.staj.repository.CourseRepository;
import com.staj.repository.EnrollmentRepository;
import com.staj.repository.StudentRepository;
import com.staj.repository.TeacherRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class EnrollmentService {

    private static final int MAX_COURSES_PER_STUDENT = 5;

    private final EnrollmentRepository enrollmentRepository;
    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;
    private final TeacherRepository teacherRepository;

    // Ders Seç
    public Enrollment selectCourse(Integer studentId, Integer courseId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new IllegalArgumentException("Öğrenci bulunamadı: " + studentId));
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("Ders bulunamadı: " + courseId));

        if (enrollmentRepository.findByStudentIdAndCourseId(studentId, courseId).isPresent()) {
            throw new IllegalArgumentException("Öğrenci bu dersi zaten almış: " + courseId);
        }
        if (enrollmentRepository.countByStudentId(studentId) >= MAX_COURSES_PER_STUDENT) {
            throw new IllegalStateException("Öğrenci en fazla " + MAX_COURSES_PER_STUDENT + " ders alabilir");
        }
        if (course.getKontenjan() != null && enrollmentRepository.countByCourseId(courseId) >= course.getKontenjan()) {
            throw new IllegalStateException("Ders kontenjanı dolu: " + courseId);
        }

        return enrollmentRepository.save(new Enrollment(student, course));
    }

    // Onayla
    public Enrollment approve(Integer enrollmentId) {
        Enrollment enrollment = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new IllegalArgumentException("Kayıt bulunamadı: " + enrollmentId));
        enrollment.setOnaylandi(true);
        return enrollmentRepository.save(enrollment);
    }

    // Reddet
    public void reject(Integer enrollmentId) {
        if (!enrollmentRepository.existsById(enrollmentId)) {
            throw new IllegalArgumentException("Kayıt bulunamadı: " + enrollmentId);
        }
        enrollmentRepository.deleteById(enrollmentId);
    }


    public List<Course> getCoursesByStudent(Integer studentId) {
        if (!studentRepository.existsById(studentId)) {
            throw new IllegalArgumentException("Öğrenci bulunamadı: " + studentId);
        }
        return enrollmentRepository.findByStudentId(studentId).stream()
                .map(Enrollment::getCourse)
                .toList();
    }


    public List<Student> getStudentsByTeacher(Integer teacherId) {
        if (!teacherRepository.existsById(teacherId)) {
            throw new IllegalArgumentException("Öğretmen bulunamadı: " + teacherId);
        }
        List<Integer> courseIds = courseRepository.findByTeacherId(teacherId).stream()
                .map(Course::getId)
                .toList();
        return enrollmentRepository.findByCourseIdIn(courseIds).stream()
                .map(Enrollment::getStudent)
                .distinct()
                .toList();
    }


    public List<Enrollment> getAllEnrollmentsWithTeachers() {
        return enrollmentRepository.findAll();
    }
}