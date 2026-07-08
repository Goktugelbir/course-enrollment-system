package com.staj.controller;

import jakarta.servlet.http.HttpServletRequest;

// JSON body mi yoksa form/key-value (x-www-form-urlencoded, form-data, query param) mi geldigini ayirt etmek icin
final class RequestBodyUtils {

    private RequestBodyUtils() {
    }

    static boolean isJson(HttpServletRequest request) {
        String contentType = request.getContentType();
        return contentType != null && contentType.toLowerCase().contains("application/json");
    }
}