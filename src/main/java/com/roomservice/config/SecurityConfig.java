package com.roomservice.config;

import com.roomservice.security.JwtAuthenticationFilter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Autowired
    private JwtAuthenticationFilter jwtAuthenticationFilter;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(authz -> authz
                // Public endpoints (no authentication required) - TEMPORARY FOR TESTING
                .requestMatchers("/api/**").permitAll()
                
                // Commented out for testing - uncomment when auth is ready
                /*
                // Read-only endpoints (authenticated users can access)
                .requestMatchers(
                    "GET:/api/blocs/**",
                    "GET:/api/etages/**", 
                    "GET:/api/salles/**"
                ).hasAnyRole("USER", "ADMIN", "ADMINISTRATEUR")
                
                // Admin-only endpoints (only admins can access)
                .requestMatchers(
                    "POST:/api/blocs/**",
                    "PUT:/api/blocs/**",
                    "DELETE:/api/blocs/**",
                    "POST:/api/etages/**",
                    "PUT:/api/etages/**", 
                    "DELETE:/api/etages/**",
                    "POST:/api/salles/**",
                    "PUT:/api/salles/**",
                    "DELETE:/api/salles/**"
                ).hasAnyRole("ADMIN", "ADMINISTRATEUR", "admin", "administrateur")
                */
                
                // Any other request requires authentication
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOriginPatterns(Arrays.asList("*"));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(Arrays.asList("*"));
        configuration.setAllowCredentials(true);
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
