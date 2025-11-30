package com.example.hirelink.Controller;


import com.example.hirelink.Dto.RegisterRequest;
import com.example.hirelink.Dto.LoginRequest;
import com.example.hirelink.Dto.AuthResponse;
import com.example.hirelink.Service.AuthService;
import org.springframework.web.bind.annotation.*;
@CrossOrigin(origins = {"http://localhost:4200"})
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public AuthResponse login(@RequestBody LoginRequest request) {
        // AuthService doit retourner un AuthResponse
        return authService.login(request);
    }

    @PostMapping("/register")
    public AuthResponse register(@RequestBody RegisterRequest request) {
        return authService.register(request);
    }
}


