[Türkçe](README.md) | **English**

# Academix API

An enterprise-grade **Student–Teacher–Course Enrollment System** backend. Built on Spring Boot with a clean layered architecture (controller → service → repository → entity), enforcing business rules at both the application and database level.

## Highlights

- **Layered, testable architecture** — clear controller/service/repository separation, no DTO overhead
- **Flexible request handling** — the same endpoints accept both `application/json` and form/query parameters (`RequestBodyUtils`)
- **Business rules enforced twice — in code and in the database**:
  - A student may enroll in **at most 5 courses** (`IllegalStateException` → `409 Conflict`)
  - **Duplicate enrollment** is blocked both in the service layer and via a `UNIQUE(student_id, course_id)` constraint
  - Enrollments require teacher approval (`approved` flag)
- **Centralized error handling** — consistent, predictable error bodies via `@RestControllerAdvice`
- **Cascade & orphan-removal** relationships — deleting a teacher/student cleanly cascades related records

## Architecture

```
com.staj
├── controller   → REST endpoints, input normalization
├── service      → business rules, validation
├── repository   → Spring Data JPA access layer
└── entity       → JPA model (Student, Teacher, Course, Enrollment)
```

**Data model:**

- `Student 1—N Enrollment N—1 Course N—1 Teacher`
- `Course.code` is unique, `Student.email` / `Teacher.email` are unique
- `Enrollment` junction table with a `UNIQUE(student_id, course_id)` constraint

## Tech Stack

| Layer                | Technology                       |
| --------------------- | --------------------------------- |
| Runtime              | Java 21                          |
| Framework            | Spring Boot 4.1.0                |
| Persistence          | Spring Data JPA + PostgreSQL 18  |
| Validation           | Spring Validation                |
| Boilerplate reduction | Lombok                           |

## API Endpoints

### `/api/ogrenciler` — Students
`POST /` · `GET /` · `GET /{id}` · `GET /ara?ad=` (search by name) · `PUT /{id}` · `DELETE /{id}`

### `/api/ogretmenler` — Teachers
`POST /` · `GET /` · `GET /{id}` · `GET /ara?ad=` (search by name) · `PUT /{id}` · `DELETE /{id}`

### `/api/dersler` — Courses
`POST /` · `GET /` · `GET /{id}` · `GET /ara?ad=` (search by name) · `GET /ogretmen/{ogretmenId}` (courses by teacher) · `PUT /{id}` · `DELETE /{id}`

### `/api/kayitlar` — Enrollments
- `POST /sec` — enroll in a course
- `PUT /{id}/onayla` — teacher approves an enrollment
- `GET /ogrenci/{ogrenciId}/dersler` — courses a student is enrolled in
- `GET /ogretmen/{ogretmenId}/ogrenciler` — students taking a given teacher's courses
- `GET /` — all enrollments

## Getting Started

### Requirements

- Java 21
- PostgreSQL (default: `localhost:5432/staj`)

### Environment Variables

```
DB_USERNAME=postgres
DB_PASSWORD=<your-password>
```

### Run

```bash
./mvnw spring-boot:run
```

Runs on `http://localhost:8080` by default.

## API Testing

The `postman/` folder contains a ready-to-use Postman collection and local environment, covering every endpoint plus edge-case scenarios (e.g. attempting a duplicate enrollment).
