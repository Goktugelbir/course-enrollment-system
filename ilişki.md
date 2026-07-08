# Staj Projesi - Öğrenci, Öğretmen, Ders Yönetim Sistemi

## Proje Özeti
Öğrenci, Öğretmen ve Derslerin yönetildiği bir eğitim yönetim sistemi.

## İş Gereksinikleri

### Temel Kurallar:
1. ✅ Bir Öğrenci **En Fazla 5 Ders** alabilir
2. ✅ Bir Öğretmen **Birden Fazla Ders** girebilir (öğretebilir)
3. ✅ Bir Öğrenci **Aynı Dersi 1 Defa** alabilir (çift kayıt yapılamaz)

## Veri Tabanı Tasarımı

### Entity Diyagramı (ER Diagram):

```
┌─────────────────┐
│    Öğrenci      │
├─────────────────┤
│ id (PK)         │
│ ad              │
│ soyad           │
│ email           │
│ telefon         │
└────────┬────────┘
         │
         │ 1:N (Bir Öğrenci birden fazla ders alabilir)
         │ MAX 5 DERS
         │
    ┌────┴─────┐
    │  Kayıt   │ (Enrollment / Subscription)
    │(Junction)│
    └────┬─────┘
         │
         │ N:1 (Çok Kayıt bir Derse ait)
         │
┌────────┴────────┐
│      Ders       │
├─────────────────┤
│ id (PK)         │
│ ad              │
│ kod             │
│ kredi           │
│ öğretmen_id (FK)│
└────────┬────────┘
         │
         │ N:1 (Çok Ders bir Öğretmene ait)
         │
┌────────┴────────┐
│    Öğretmen     │
├─────────────────┤
│ id (PK)         │
│ ad              │
│ soyad           │
│ email           │
│ bölüm           │
└─────────────────┘
```

## Tablolar ve İlişkiler

### 1. **Öğrenci Tablosu** (Student)
```sql
CREATE TABLE ogrenci (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  ad VARCHAR(50) NOT NULL,
  soyad VARCHAR(50) NOT NULL,
  email VARCHAR(100) UNIQUE,
  telefon VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 2. **Öğretmen Tablosu** (Teacher)
```sql
CREATE TABLE ogretmen (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    ad VARCHAR(50) NOT NULL,
    soyad VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE,
    bolum VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 3. **Ders Tablosu** (Course)
```sql
CREATE TABLE ders (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    ad VARCHAR(100) NOT NULL,
    kod VARCHAR(20) UNIQUE NOT NULL,
    kredi INT,
    ogretmen_id BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ogretmen_id) REFERENCES ogretmen(id)
);
```

### 4. **Kayıt Tablosu** (Enrollment / Junction Table)
```sql
CREATE TABLE ogrenci_ders (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    ogrenci_id BIGINT NOT NULL,
    ders_id BIGINT NOT NULL,
    kayit_tarihi TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ogrenci_id) REFERENCES ogrenci(id),
    FOREIGN KEY (ders_id) REFERENCES ders(id),
    UNIQUE KEY unique_ogrenci_ders (ogrenci_id, ders_id)
);
```

## JPA Entity İlişkileri

### İlişki Türleri:
- **Öğrenci → Ders**: `@ManyToMany` (junction table: ogrenci_ders)
- **Öğretmen → Ders**: `@OneToMany` (bir öğretmen birden fazla ders)
- **Ders → Öğretmen**: `@ManyToOne`

## İş Mantığı Validasyonları

1. **Ders Kaydı Sınırlaması**: Öğrenci kaydı yaparken, öğrencinin mevcut ders sayısı < 5 kontrolü
2. **Çift Kayıt Kontrolü**: UNIQUE constraint `(ogrenci_id, ders_id)` ile DB seviyesinde güvence
3. **Cascade**: Öğretmen silindiğinde dersleri nasıl davranacak? (silinecek/duracak)

## Geliştirme Adımları

1. ✅ Veritabanı tasarımı (bu dosya)
2. ⬜ JPA Entity sınıfları oluştur
3. ⬜ Repository sınıfları oluştur
4. ⬜ Service layer oluştur (iş mantığı)
5. ⬜ Controller oluştur (API endpoints)
6. ⬜ Testler yaz

## PostgreSQL Bağlantı Bilgileri

- **Host**: localhost
- **Port**: 5432
- **Veritabanı**: staj
- Kullanıcı adı/şifre `DB_USERNAME` / `DB_PASSWORD` ortam değişkenlerinden okunuyor (bkz. `application.properties`)
