package com.fintrack.user.dto;

import com.fintrack.user.model.UserRole;
import lombok.Data;

import java.time.LocalDateTime;

public class UserDtos {

    @Data
    public static class CreateProfileRequest {
        private String firstName;
        private String lastName;
        private String email;
        private String phone;
        private String address;
        private String currency = "USD";
        private String timezone = "UTC";
        private UserRole role = UserRole.USER;
    }

    @Data
    public static class UpdateProfileRequest {
        private String phone;
        private String address;
        private String currency;
        private String timezone;
        private String avatarUrl;
        private boolean notificationsEnabled;
    }

    @Data
    public static class UserProfileResponse {
        private Long id;
        private Long userId;
        private String firstName;
        private String lastName;
        private String email;
        private String phone;
        private String address;
        private String currency;
        private String timezone;
        private String avatarUrl;
        private UserRole role;
        private boolean notificationsEnabled;
        private LocalDateTime createdAt;
    }
}
