package com.staj.controller;

import com.staj.entity.Kullanici;
import com.staj.entity.Rol;
import com.staj.service.AuthService;
import com.staj.service.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final JwtService jwtService;

    public record RegisterRequest(String ad, String soyad, String email, String sifre, String rol) {
    }

    public record LoginRequest(String email, String sifre, Boolean beniHatirlat) {
    }

    public record AuthResponse(String token, Integer id, String ad, String soyad, String email, String rol,
                                Integer ogrenciId, Integer ogretmenId) {
    }

    @PostMapping("/register")
    public AuthResponse register(@RequestBody RegisterRequest request) {
        Rol rol = parseRol(request.rol());
        Kullanici kullanici = authService.register(request.ad(), request.soyad(), request.email(), request.sifre(), rol);
        return toResponse(kullanici, null);
    }

    @PostMapping("/login")
    public AuthResponse login(@RequestBody LoginRequest request) {
        Kullanici kullanici = authService.login(request.email(), request.sifre());
        return toResponse(kullanici, jwtService.generate(kullanici));
    }

    private Rol parseRol(String rol) {
        if (!"OGRENCI".equals(rol) && !"OGRETMEN".equals(rol)) {
            throw new IllegalArgumentException("Rol 'OGRENCI' veya 'OGRETMEN' olmalıdır.");
        }
        return Rol.valueOf(rol);
    }

    private AuthResponse toResponse(Kullanici kullanici, String token) {
        Integer ogrenciId = kullanici.getStudent() != null ? kullanici.getStudent().getId() : null;
        Integer ogretmenId = kullanici.getTeacher() != null ? kullanici.getTeacher().getId() : null;
        return new AuthResponse(token, kullanici.getId(), kullanici.getAd(), kullanici.getSoyad(),
                kullanici.getEmail(), kullanici.getRol().name(), ogrenciId, ogretmenId);
    }
}
