package com.staj.controller;

import tools.jackson.databind.ObjectMapper;
import com.staj.entity.Teacher;
import com.staj.service.TeacherService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/ogretmenler")
@RequiredArgsConstructor
public class TeacherController {

    private final TeacherService teacherService;
    private final ObjectMapper objectMapper;

    // JSON body (raw) veya form/key-value (form-data, x-www-form-urlencoded) ile calisir
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Teacher save(HttpServletRequest request,
                         @RequestParam(required = false) String ad,
                         @RequestParam(required = false) String soyad,
                         @RequestParam(required = false) String email,
                         @RequestParam(required = false) String bolum) throws IOException {
        Teacher teacher = RequestBodyUtils.isJson(request)
                ? objectMapper.readValue(request.getInputStream(), Teacher.class)
                : new Teacher(ad, soyad, email, bolum);
        return teacherService.save(teacher);
    }

    @GetMapping
    public List<Teacher> getAll() {
        return teacherService.getAll();
    }

    @GetMapping("/{id}")
    public Teacher getById(@PathVariable Integer id) {
        return teacherService.getById(id);
    }

    @GetMapping("/ara")
    public List<Teacher> getByName(@RequestParam String ad) {
        return teacherService.getByName(ad);
    }

    @PutMapping("/{id}")
    public Teacher update(@PathVariable Integer id, HttpServletRequest request,
                           @RequestParam(required = false) String ad,
                           @RequestParam(required = false) String soyad,
                           @RequestParam(required = false) String email,
                           @RequestParam(required = false) String bolum) throws IOException {
        Teacher teacher = RequestBodyUtils.isJson(request)
                ? objectMapper.readValue(request.getInputStream(), Teacher.class)
                : new Teacher(ad, soyad, email, bolum);
        return teacherService.update(id, teacher);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Integer id) {
        teacherService.delete(id);
    }
}