package com.staj.service;

import com.staj.entity.Teacher;
import com.staj.repository.TeacherRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TeacherService {

    private final TeacherRepository teacherRepository;

    public Teacher save(Teacher teacher) {
        if (teacher.getEmail() != null && teacherRepository.findByEmail(teacher.getEmail()).isPresent()) {
            throw new IllegalArgumentException("Bu email adresine sahip bir öğretmen zaten var: " + teacher.getEmail());
        }
        return teacherRepository.save(teacher);
    }

    public List<Teacher> getAll() {
        return teacherRepository.findAll();
    }

    public Teacher getById(Integer id) {
        return teacherRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Öğretmen bulunamadı: " + id));
    }

    public List<Teacher> getByName(String name) {
        return teacherRepository.findByAdContainingIgnoreCaseOrSoyadContainingIgnoreCase(name, name);
    }

    public Teacher update(Integer id, Teacher updatedTeacher) {
        Teacher teacher = teacherRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Öğretmen bulunamadı: " + id));

        if (updatedTeacher.getEmail() != null) {
            teacherRepository.findByEmail(updatedTeacher.getEmail())
                    .filter(existing -> !existing.getId().equals(id))
                    .ifPresent(existing -> {
                        throw new IllegalArgumentException("Bu email adresine sahip bir öğretmen zaten var: " + updatedTeacher.getEmail());
                    });
        }

        teacher.setAd(updatedTeacher.getAd());
        teacher.setSoyad(updatedTeacher.getSoyad());
        teacher.setEmail(updatedTeacher.getEmail());
        teacher.setBolum(updatedTeacher.getBolum());
        return teacherRepository.save(teacher);
    }

    public void delete(Integer id) {
        if (!teacherRepository.existsById(id)) {
            throw new IllegalArgumentException("Öğretmen bulunamadı: " + id);
        }
        teacherRepository.deleteById(id);
    }
}
