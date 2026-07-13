package com.staj.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "kullanici")
@Getter
@Setter
@NoArgsConstructor
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Kullanici {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "ad", nullable = false, length = 50)
    private String ad;

    @Column(name = "soyad", nullable = false, length = 50)
    private String soyad;

    @Column(name = "email", nullable = false, unique = true, length = 100)
    private String email;

    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    @Column(name = "sifre_hash", nullable = false)
    private String sifreHash;

    @Enumerated(EnumType.STRING)
    @Column(name = "rol", nullable = false, length = 20)
    private Rol rol;

    // Rol=OGRENCI ise dolu, kullanıcının kendi öğrenci kaydına bağlanır
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ogrenci_id")
    private Student student;

    // Rol=OGRETMEN ise dolu, kullanıcının kendi öğretmen kaydına bağlanır
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ogretmen_id")
    private Teacher teacher;

    @Column(name = "olusturma_tarihi")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Kullanici(String ad, String soyad, String email, String sifreHash, Rol rol) {
        this.ad = ad;
        this.soyad = soyad;
        this.email = email;
        this.sifreHash = sifreHash;
        this.rol = rol;
    }
}
