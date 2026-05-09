package com.fintrack.user.service;

import com.fintrack.user.dto.UserDtos.*;
import com.fintrack.user.model.UserProfile;
import com.fintrack.user.model.UserRole;
import com.fintrack.user.repository.UserProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserProfileService {

    private final UserProfileRepository userProfileRepository;

    @Transactional
    public UserProfileResponse createProfile(Long userId, CreateProfileRequest request) {
        if (userProfileRepository.existsByUserId(userId)) {
            // Update existing
            return updateExistingProfile(userId, request);
        }
        UserProfile profile = UserProfile.builder()
                .userId(userId)
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .address(request.getAddress())
                .currency(request.getCurrency() != null ? request.getCurrency() : "USD")
                .timezone(request.getTimezone() != null ? request.getTimezone() : "UTC")
                .role(request.getRole() != null ? request.getRole() : UserRole.USER)
                .notificationsEnabled(true)
                .build();
        return mapToResponse(userProfileRepository.save(profile));
    }

    private UserProfileResponse updateExistingProfile(Long userId, CreateProfileRequest request) {
        UserProfile profile = userProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Profile not found"));
        profile.setFirstName(request.getFirstName());
        profile.setLastName(request.getLastName());
        profile.setEmail(request.getEmail());
        if (request.getPhone() != null) profile.setPhone(request.getPhone());
        if (request.getCurrency() != null) profile.setCurrency(request.getCurrency());
        if (request.getRole() != null) profile.setRole(request.getRole());
        return mapToResponse(userProfileRepository.save(profile));
    }

    public UserProfileResponse getProfile(Long userId) {
        return mapToResponse(userProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Profile not found for user: " + userId)));
    }

    @Transactional
    public UserProfileResponse updateProfile(Long userId, UpdateProfileRequest request) {
        UserProfile profile = userProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Profile not found for user: " + userId));
        if (request.getPhone() != null) profile.setPhone(request.getPhone());
        if (request.getAddress() != null) profile.setAddress(request.getAddress());
        if (request.getCurrency() != null) profile.setCurrency(request.getCurrency());
        if (request.getTimezone() != null) profile.setTimezone(request.getTimezone());
        if (request.getAvatarUrl() != null) profile.setAvatarUrl(request.getAvatarUrl());
        profile.setNotificationsEnabled(request.isNotificationsEnabled());
        return mapToResponse(userProfileRepository.save(profile));
    }

    public List<UserProfileResponse> getAllProfiles() {
        return userProfileRepository.findAll()
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Transactional
    public void deleteProfile(Long userId) {
        UserProfile profile = userProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Profile not found"));
        userProfileRepository.delete(profile);
    }

    private UserProfileResponse mapToResponse(UserProfile p) {
        UserProfileResponse r = new UserProfileResponse();
        r.setId(p.getId());
        r.setUserId(p.getUserId());
        r.setFirstName(p.getFirstName());
        r.setLastName(p.getLastName());
        r.setEmail(p.getEmail());
        r.setPhone(p.getPhone());
        r.setAddress(p.getAddress());
        r.setCurrency(p.getCurrency());
        r.setTimezone(p.getTimezone());
        r.setAvatarUrl(p.getAvatarUrl());
        r.setRole(p.getRole());
        r.setNotificationsEnabled(p.isNotificationsEnabled());
        r.setCreatedAt(p.getCreatedAt());
        return r;
    }
}
