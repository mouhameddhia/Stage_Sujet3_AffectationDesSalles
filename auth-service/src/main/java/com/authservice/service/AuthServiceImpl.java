package com.authservice.service;

import com.authservice.dto.AuthResponse;
import com.authservice.dto.LoginRequest;
import com.authservice.dto.SignupRequest;
import com.authservice.exception.ConflictException;
import com.authservice.model.User;
import com.authservice.security.JwtUtil;
import org.springframework.stereotype.Service;

@Service
public class AuthServiceImpl implements AuthService {

    private final UserServiceImpl userService;
    private final JwtUtil jwtUtil;

    public AuthServiceImpl(UserServiceImpl userService, JwtUtil jwtUtil) {
        this.userService = userService;
        this.jwtUtil = jwtUtil;
    }

    @Override
    public AuthResponse signup(SignupRequest signupRequest) {
        // Debug logging
        System.out.println("DEBUG - SignupRequest received:");
        System.out.println("Nom: " + signupRequest.getNom());
        System.out.println("Email: " + signupRequest.getEmail());
        System.out.println("MotDePasse: " + signupRequest.getMotDePasse());
        System.out.println("Role: " + signupRequest.getRole());
        
        // Check if user already exists
        System.out.println("DEBUG - Checking if user exists with email: " + signupRequest.getEmail());
        if (userService.findByEmail(signupRequest.getEmail()).isPresent()) {
            System.out.println("DEBUG - User already exists, throwing exception");
            throw new ConflictException("User with this email already exists");
        }
        System.out.println("DEBUG - User does not exist, proceeding with signup");

        // Create new user
        User user = new User();
        user.setNom(signupRequest.getNom());
        user.setEmail(signupRequest.getEmail());
        user.setMotDePasse(signupRequest.getMotDePasse());
        user.setRole(signupRequest.getRole() != null ? signupRequest.getRole() : "user");

        // Debug logging
        System.out.println("DEBUG - User object before save:");
        System.out.println("Nom: " + user.getNom());
        System.out.println("Email: " + user.getEmail());
        System.out.println("MotDePasse: " + user.getMotDePasse());
        System.out.println("Role: " + user.getRole());

        // Save user (password will be hashed in the service)
        System.out.println("DEBUG - Calling userService.save()");
        User savedUser = userService.save(user);
        System.out.println("DEBUG - User saved successfully with ID: " + savedUser.getIdUser());

        // Generate JWT token
        System.out.println("DEBUG - Generating JWT token");
        String token = jwtUtil.generateToken(savedUser.getEmail(), savedUser.getRole(), savedUser.getIdUser());
        System.out.println("DEBUG - JWT token generated successfully");

        // Return response without password
        System.out.println("DEBUG - Creating AuthResponse and returning");
        return new AuthResponse(token, savedUser.getNom(), savedUser.getEmail(), savedUser.getRole(), savedUser.getIdUser());
    }

    @Override
    public AuthResponse login(LoginRequest loginRequest) {
        // Find user by email
        User user = userService.findByEmail(loginRequest.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid email or password"));

        // Check password
        if (!userService.checkPassword(loginRequest.getMotDePasse(), user.getMotDePasse())) {
            throw new RuntimeException("Invalid email or password");
        }

        // Generate JWT token
        String token = jwtUtil.generateToken(user.getEmail(), user.getRole(), user.getIdUser());

        // Return response without password
        return new AuthResponse(token, user.getNom(), user.getEmail(), user.getRole(), user.getIdUser());
    }
}
