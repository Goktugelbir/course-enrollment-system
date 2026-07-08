package com.staj.controller;

import tools.jackson.databind.ObjectMapper;
import com.staj.entity.Student;
import com.staj.service.StudentService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/ogrenciler")
@RequiredArgsConstructor
public class StudentController {

    private final StudentService studentService;
    private final ObjectMapper objectMapper;

    // JSON body (raw) veya form/key-value (form-data, x-www-form-urlencoded) ile calisir
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Student save(HttpServletRequest request,
                         @RequestParam(required = false) String ad,
                         @RequestParam(required = false) String soyad,
                         @RequestParam(required = false) String email,
                         @RequestParam(required = false) String telefon) throws IOException {
        Student student = RequestBodyUtils.isJson(request)
                ? objectMapper.readValue(request.getInputStream(), Student.class)
                : new Student(ad, soyad, email, telefon);
        return studentService.save(student);
    }

    @GetMapping
    public List<Student> getAll() {
        return studentService.getAll();
    }

    @GetMapping("/{id}")
    public Student getById(@PathVariable Integer id) {
        return studentService.getById(id);
    }

    @GetMapping("/ara")
    public List<Student> getByName(@RequestParam String ad) {
        return studentService.getByName(ad);
    }

    @PutMapping("/{id}")
    public Student update(@PathVariable Integer id, HttpServletRequest request,
                           @RequestParam(required = false) String ad,
                           @RequestParam(required = false) String soyad,
                           @RequestParam(required = false) String email,
                           @RequestParam(required = false) String telefon) throws IOException {
        Student student = RequestBodyUtils.isJson(request)
                ? objectMapper.readValue(request.getInputStream(), Student.class)
                : new Student(ad, soyad, email, telefon);
        return studentService.update(id, student);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Integer id) {
        studentService.delete(id);
    }
}