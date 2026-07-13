package com.staj.service;

import com.staj.entity.Kullanici;
import com.staj.entity.Rol;
import com.staj.entity.Student;
import com.staj.entity.Teacher;
import com.staj.repository.KullaniciRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final KullaniciRepository kullaniciRepository;
    private final StudentService studentService;
    private final TeacherService teacherService;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public Kullanici register(String ad, String soyad, String email, String sifre, Rol rol) {
        if (ad == null || ad.isBlank() || soyad == null || soyad.isBlank()) {
            throw new IllegalArgumentException("Ad ve soyad girilmelidir.");
        }
        if (email == null || email.isBlank() || sifre == null || sifre.isBlank()) {
            throw new IllegalArgumentException("E-posta ve şifre girilmelidir.");
        }
        if (rol == null || rol == Rol.ADMIN) {
            throw new IllegalArgumentException("Geçersiz rol.");
        }
        if (kullaniciRepository.findByEmail(email).isPresent()) {
            throw new IllegalArgumentException("Bu e-posta adresine sahip bir kullanıcı zaten var: " + email);
        }

        Kullanici kullanici = new Kullanici(ad, soyad, email, passwordEncoder.encode(sifre), rol);

        if (rol == Rol.OGRENCI) {
            Student student = studentService.save(new Student(ad, soyad, email, null));
            kullanici.setStudent(student);
        } else {
            Teacher teacher = teacherService.save(new Teacher(ad, soyad, email, null));
            kullanici.setTeacher(teacher);
        }

        return kullaniciRepository.save(kullanici);
    }

    public Kullanici login(String email, String sifre) {
        Kullanici kullanici = kullaniciRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("E-posta veya şifre hatalı."));
        if (!passwordEncoder.matches(sifre, kullanici.getSifreHash())) {
            throw new IllegalArgumentException("E-posta veya şifre hatalı.");
        }
        return kullanici;
    }
}
