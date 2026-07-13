package com.staj.security;

import com.staj.entity.Rol;

public record AuthenticatedUser(Integer id, String email, Rol rol) {
}