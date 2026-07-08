package com.staj.service;

import com.staj.entity.Student;
import com.staj.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class StudentService {

    private final StudentRepository studentRepository;

    public Student save(Student student) {
        if (student.getEmail() != null && studentRepository.findByEmail(student.getEmail()).isPresent()) {
            throw new IllegalArgumentException("Bu email adresine sahip bir öğrenci zaten var: " + student.getEmail());
        }
        return studentRepository.save(student);
    }

    public List<Student> getAll() {
        return studentRepository.findAll();
    }

    public Student getById(Integer id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Öğrenci bulunamadı: " + id));
    }

    public List<Student> getByName(String name) {
        return studentRepository.findByAdContainingIgnoreCaseOrSoyadContainingIgnoreCase(name, name);
    }

    public Student update(Integer id, Student updatedStudent) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Öğrenci bulunamadı: " + id));

        if (updatedStudent.getEmail() != null) {
            studentRepository.findByEmail(updatedStudent.getEmail())
                    .filter(existing -> !existing.getId().equals(id))
                    .ifPresent(existing -> {
                        throw new IllegalArgumentException("Bu email adresine sahip bir öğrenci zaten var: " + updatedStudent.getEmail());
                    });
        }

        student.setAd(updatedStudent.getAd());
        student.setSoyad(updatedStudent.getSoyad());
        student.setEmail(updatedStudent.getEmail());
        student.setTelefon(updatedStudent.getTelefon());
        return studentRepository.save(student);
    }

    public void delete(Integer id) {
        if (!studentRepository.existsById(id)) {
            throw new IllegalArgumentException("Öğrenci bulunamadı: " + id);
        }
        studentRepository.deleteById(id);










































































































































    }
}
