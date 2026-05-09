package com.fintrack.auth.dto;

import com.fintrack.auth.model.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

public class AuthDtos {

    @Data
    public static class RegisterRequest {
        @NotBlank(message = "First name is required")
        private String firstName;

        @NotBlank(message = "Last name is required")
        private String lastName;

        @Email(message = "Invalid email format")
        @NotBlank(message = "Email is required")
        private String email;

        @Size(min = 8, message = "Password must be at least 8 characters")
        @NotBlank(message = "Password is required")
        private String password;

        private Role role = Role.USER;
    }

    @Data
    public static class LoginRequest {
        @Email
        @NotBlank
        private String email;

        @NotBlank
        private String password;
    }

    @Data
    public static class AuthResponse {
        private String token;
        private String email;
        private String firstName;
        private String lastName;
        private String role;
        private Long userId;

        public AuthResponse(String token, String email, String firstName,
                            String lastName, String role, Long userId) {
            this.token = token;
            this.email = email;
            this.firstName = firstName;
            this.lastName = lastName;
            this.role = role;
            this.userId = userId;
        }
    }

    @Data
    public static class ValidateTokenResponse {
        private boolean valid;
        private String userId;
        private String role;

        public ValidateTokenResponse(boolean valid, String userId, String role) {
            this.valid = valid;
            this.userId = userId;
            this.role = role;
        }
    }
}
