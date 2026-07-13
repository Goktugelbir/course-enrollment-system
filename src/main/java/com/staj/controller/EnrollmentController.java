package com.staj.controller;

import com.staj.entity.Course;
import com.staj.entity.Enrollment;
import com.staj.entity.Student;
import com.staj.service.EnrollmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/kayitlar")
@RequiredArgsConstructor
public class EnrollmentController {

    private final EnrollmentService enrollmentService;

    // 27 - Ders Seç
    @PostMapping("/sec")
    @ResponseStatus(HttpStatus.CREATED)
    public Enrollment selectCourse(@RequestParam Integer ogrenciId, @RequestParam Integer dersId) {
        return enrollmentService.selectCourse(ogrenciId, dersId);
    }

    // 28 - Onayla
    @PutMapping("/{id}/onayla")
    public Enrollment approve(@PathVariable Integer id) {
        return enrollmentService.approve(id);
    }

    // Reddet
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void reject(@PathVariable Integer id) {
        enrollmentService.reject(id);
    }

    // 29 - Öğrencinin seçtiği dersler
    @GetMapping("/ogrenci/{ogrenciId}/dersler")
    public List<Course> getCoursesByStudent(@PathVariable Integer ogrenciId) {
        return enrollmentService.getCoursesByStudent(ogrenciId);
    }

    // 29 - Öğretmenin girdiği dersleri alan öğrenciler
    @GetMapping("/ogretmen/{ogretmenId}/ogrenciler")
    public List<Student> getStudentsByTeacher(@PathVariable Integer ogretmenId) {
        return enrollmentService.getStudentsByTeacher(ogretmenId);
    }

    // 30 - Her bir ders alan öğrenci ve o dersi veren öğretmen
    @GetMapping
    public List<Enrollment> getAllEnrollmentsWithTeachers() {
        return enrollmentService.getAllEnrollmentsWithTeachers();
    }
}