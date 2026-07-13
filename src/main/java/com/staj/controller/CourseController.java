package com.staj.controller;

import tools.jackson.databind.ObjectMapper;
import com.staj.entity.Course;
import com.staj.entity.Teacher;
import com.staj.service.CourseService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/dersler")
@RequiredArgsConstructor
public class CourseController {

    private final CourseService courseService;
    private final ObjectMapper objectMapper;

    // JSON body'de "teacher": {"id": X} olarak, form/key-value'da duz "teacherId" olarak gonderilir
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Course save(HttpServletRequest request,
                        @RequestParam(required = false) String ad,
                        @RequestParam(required = false) String kod,
                        @RequestParam(required = false) Integer kredi,
                        @RequestParam(required = false) Integer kontenjan,
                        @RequestParam(required = false) Integer teacherId) throws IOException {
        Course course = RequestBodyUtils.isJson(request)
                ? objectMapper.readValue(request.getInputStream(), Course.class)
                : new Course(ad, kod, kredi, kontenjan, teacherReference(teacherId));
        return courseService.save(course);
    }

    @GetMapping
    public List<Course> getAll() {
        return courseService.getAll();
    }

    @GetMapping("/{id}")
    public Course getById(@PathVariable Integer id) {
        return courseService.getById(id);
    }

    @GetMapping("/ara")
    public List<Course> getByLesson(@RequestParam String ad) {
        return courseService.getByLesson(ad);
    }

    @GetMapping("/ogretmen/{ogretmenId}")
    public List<Course> getByTeacher(@PathVariable Integer ogretmenId) {
        return courseService.getByTeacher(ogretmenId);
    }

    @PutMapping("/{id}")
    public Course update(@PathVariable Integer id, HttpServletRequest request,
                          @RequestParam(required = false) String ad,
                          @RequestParam(required = false) String kod,
                          @RequestParam(required = false) Integer kredi,
                          @RequestParam(required = false) Integer kontenjan,
                          @RequestParam(required = false) Integer teacherId) throws IOException {
        Course course = RequestBodyUtils.isJson(request)
                ? objectMapper.readValue(request.getInputStream(), Course.class)
                : new Course(ad, kod, kredi, kontenjan, teacherReference(teacherId));
        return courseService.update(id, course);
    }

    private static Teacher teacherReference(Integer teacherId) {
        if (teacherId == null) {
            return null;
        }
        Teacher teacher = new Teacher();
        teacher.setId(teacherId);
        return teacher;
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Integer id) {
        courseService.delete(id);
    }
}