**Türkçe** | [English](README.en.md)

# Academix API

Kurumsal düzeyde bir **Öğrenci–Öğretmen–Ders Kayıt Sistemi** backend'i. Spring Boot üzerine inşa edilmiş, katmanlı mimari (controller → service → repository → entity) ile yazılmış, iş kurallarını veritabanı seviyesinde de garanti altına alan bir REST API.

## Öne Çıkanlar

- **Katmanlı, test edilebilir mimari** — controller/service/repository ayrımı, DTO'suz sade veri akışı
- **Esnek istek işleme** — aynı endpoint hem `application/json` hem form/query parametrelerini kabul eder (`RequestBodyUtils`)
- **İş kuralları kod + veritabanı seviyesinde çift güvence altında**:
  - Bir öğrenci en fazla **5 derse** kayıt olabilir (`IllegalStateException` → `409 Conflict`)
  - Aynı derse **çift kayıt** hem serviste hem `UNIQUE(ogrenci_id, ders_id)` kısıtıyla engellenir
  - Kayıtlar öğretmen onayına tabi (`onaylandi` alanı)
- **Merkezi hata yönetimi** — `@RestControllerAdvice` ile tutarlı, öngörülebilir hata gövdeleri
- **Cascade & orphan-removal** ilişkileri — bir öğretmen/öğrenci silindiğinde bağlı kayıtlar tutarlı şekilde temizlenir

## Mimari

```
com.staj
├── controller   → REST endpoint'leri, giriş normalizasyonu
├── service      → iş kuralları, validasyon
├── repository   → Spring Data JPA erişim katmanı
└── entity       → JPA modeli (Student, Teacher, Course, Enrollment)
```

**Veri modeli:**

- `Student 1—N Enrollment N—1 Course N—1 Teacher`
- `Course.kod` benzersiz, `Student.email` / `Teacher.email` benzersiz
- `Enrollment` junction tablosu, `(ogrenci_id, ders_id)` üzerinde `UNIQUE` kısıt

## Teknoloji Yığını

| Katman               | Teknoloji                        |
| -------------------- | --------------------------------- |
| Runtime              | Java 21                          |
| Framework            | Spring Boot 4.1.0                |
| Persistence          | Spring Data JPA + PostgreSQL 18  |
| Validasyon           | Spring Validation                |
| Boilerplate azaltma  | Lombok                           |

## API Uç Noktaları

### `/api/ogrenciler` — Öğrenci
`POST /` · `GET /` · `GET /{id}` · `GET /ara?ad=` · `PUT /{id}` · `DELETE /{id}`

### `/api/ogretmenler` — Öğretmen
`POST /` · `GET /` · `GET /{id}` · `GET /ara?ad=` · `PUT /{id}` · `DELETE /{id}`

### `/api/dersler` — Ders
`POST /` · `GET /` · `GET /{id}` · `GET /ara?ad=` · `GET /ogretmen/{ogretmenId}` · `PUT /{id}` · `DELETE /{id}`

### `/api/kayitlar` — Kayıt (Enrollment)
- `POST /sec` — derse kayıt ol
- `PUT /{id}/onayla` — kaydı öğretmen onayına al
- `GET /ogrenci/{ogrenciId}/dersler` — öğrencinin aldığı dersler
- `GET /ogretmen/{ogretmenId}/ogrenciler` — öğretmenin öğrencileri
- `GET /` — tüm kayıtlar

## Kurulum

### Gereksinimler

- Java 21
- PostgreSQL (varsayılan: `localhost:5432/staj`)

### Ortam Değişkenleri

```
DB_USERNAME=postgres
DB_PASSWORD=<şifreniz>
```

### Çalıştırma

```bash
./mvnw spring-boot:run
```

Varsayılan olarak `http://localhost:8080` üzerinde ayağa kalkar.

## API Testleri

`postman/` klasöründe hazır bir Postman koleksiyonu ve local environment dosyası bulunur; tüm uç noktalar ve uç durum senaryoları (ör. çift kayıt denemesi) için hazır istekler içerir.