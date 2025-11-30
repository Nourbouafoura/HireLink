package com.example.hirelink.Model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.Collections;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "users")
@Data
public class User implements UserDetails {
    @Id
    private String id;
    private String email;
    private String password;
    private String role;
    private String name;
    private String image; // NOUVEL ATTRIBUT POUR LA PHOTO DE PROFIL

    private EmployerProfile employerProfile;
    private JobSeekerProfile jobSeekerProfile;

    // Implémentation correcte de UserDetails
    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        // Retourne les autorités basées sur le rôle
        return Collections.singletonList(new SimpleGrantedAuthority("ROLE_" + role));
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return true;
    }
}