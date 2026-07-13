package com.staj.security;

import com.staj.entity.Rol;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import tools.jackson.databind.ObjectMapper;

import java.util.Map;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;
    private final ObjectMapper objectMapper;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/api/auth/**").permitAll()
                        .requestMatchers("/", "/index.html", "/assets/**", "/css/**", "/favicon.ico").permitAll()
                        .requestMatchers("/api/ogrenciler/**", "/api/ogretmenler/**").hasRole(Rol.ADMIN.name())
                        .requestMatchers(HttpMethod.DELETE, "/api/dersler/**").hasRole(Rol.ADMIN.name())
                        .requestMatchers(HttpMethod.POST, "/api/dersler/**").hasAnyRole(Rol.ADMIN.name(), Rol.OGRETMEN.name())
                        .requestMatchers(HttpMethod.PUT, "/api/dersler/**").hasAnyRole(Rol.ADMIN.name(), Rol.OGRETMEN.name())
                        .requestMatchers(HttpMethod.GET, "/api/dersler/**")
                        .hasAnyRole(Rol.ADMIN.name(), Rol.OGRETMEN.name(), Rol.OGRENCI.name())
                        .requestMatchers(HttpMethod.POST, "/api/kayitlar/sec").hasAnyRole(Rol.ADMIN.name(), Rol.OGRENCI.name())
                        .requestMatchers(HttpMethod.PUT, "/api/kayitlar/*/onayla").hasAnyRole(Rol.ADMIN.name(), Rol.OGRETMEN.name())
                        .requestMatchers(HttpMethod.DELETE, "/api/kayitlar/**").hasAnyRole(Rol.ADMIN.name(), Rol.OGRETMEN.name())
                        .requestMatchers(HttpMethod.GET, "/api/kayitlar/**")
                        .hasAnyRole(Rol.ADMIN.name(), Rol.OGRETMEN.name(), Rol.OGRENCI.name())
                        .anyRequest().authenticated())
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint((request, response, authException) ->
                                writeError(response, HttpServletResponse.SC_UNAUTHORIZED, "Giriş yapmanız gerekiyor."))
                        .accessDeniedHandler((request, response, accessDeniedException) ->
                                writeError(response, HttpServletResponse.SC_FORBIDDEN, "Bu işlem için yetkiniz yok.")))
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    private void writeError(HttpServletResponse response, int status, String message) throws java.io.IOException {
        response.setStatus(status);
        response.setCharacterEncoding("UTF-8");
        response.setContentType("application/json");
        response.getWriter().write(objectMapper.writeValueAsString(Map.of("hata", message)));
    }
}
