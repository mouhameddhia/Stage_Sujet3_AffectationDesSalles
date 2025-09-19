package com.authservice.config;

import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.transaction.annotation.EnableTransactionManagement;

@Configuration
@EntityScan(basePackages = "com.authservice.model")
@EnableJpaRepositories(basePackages = "com.authservice.repository")
@EnableTransactionManagement
public class AuthServiceConfig {
    // This ensures only auth-service packages are scanned
}
