package com.expensetracker.dto;

import java.time.LocalDateTime;

public record UserSettingsResponse(
        Long id,
        String firstName,
        String lastName,
        String username,
        String email,
        LocalDateTime createdAt
) {
}