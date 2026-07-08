package com.staj.repository;

import com.staj.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

// Öğrenci verilerini veritabanından almak için
@Repository
public interface StudentRepository extends JpaRepository<Student, Integer> {
    // Email'e göre öğrenci ara
    Optional<Student> findByEmail(String email);


    List<Student> findByAdContainingIgnoreCaseOrSoyadContainingIgnoreCase(String ad, String soyad);
}
