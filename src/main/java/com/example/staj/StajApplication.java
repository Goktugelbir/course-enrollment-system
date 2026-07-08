package com.example.staj;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.boot.persistence.autoconfigure.EntityScan;

@SpringBootApplication
@ComponentScan(basePackages = {"com.example", "com.staj"})
@EnableJpaRepositories(basePackages = {"com.staj.repository"})
@EntityScan(basePackages = {"com.staj.entity"})
public class StajApplication {
    public static void main(String[] args) {
        SpringApplication.run(StajApplication.class, args);
    }
}
