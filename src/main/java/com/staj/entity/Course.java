package com.staj.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "ders")
@Getter
@Setter
@NoArgsConstructor
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Course {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "ad", nullable = false, length = 100)
    private String ad;

    @Column(name = "kod", unique = true, nullable = false, length = 20)
    private String kod;

    @Column(name = "kredi")
    private Integer kredi;

    // FetchType.LAZY çağrıldığında veritabanından çekilir — performans için önemli, gereksiz join yapılmaz.
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ogretmen_id", nullable = false)
    private Teacher teacher;

    @Column(name = "olusturma_tarihi")
    private LocalDateTime createdAt;

    @JsonIgnore
    @OneToMany(mappedBy = "course", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Enrollment> enrollments = new ArrayList<>();

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Course(String ad, String kod, Integer kredi, Teacher teacher) {
        this.ad = ad;
        this.kod = kod;
        this.kredi = kredi;
        this.teacher = teacher;
    }
}