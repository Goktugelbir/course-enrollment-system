package com.staj.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "ogrenci_ders", uniqueConstraints = {

    @UniqueConstraint(columnNames = {"ogrenci_id", "ders_id"})
})
@Getter
@Setter
@NoArgsConstructor
public class Enrollment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    // Hangi öğrenci kayıtlı
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ogrenci_id", nullable = false)
    private Student student;

    // Hangi derse kayıtlı
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ders_id", nullable = false)
    private Course course;

    // Kayıt tarihi
    @Column(name = "kayit_tarihi")
    private LocalDateTime kayitTarihi;

    // Öğretmen onayladı mı
    @Column(name = "onaylandi", nullable = false)
    private boolean onaylandi = false;

    @PrePersist
    protected void onCreate() {
        kayitTarihi = LocalDateTime.now();
    }

    public Enrollment(Student student, Course course) {
        this.student = student;
        this.course = course;
    }
}