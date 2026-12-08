
package com.expensetracker.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.expensetracker.dto.UserSettingsResponse;
import com.expensetracker.service.UserSettingsService;

import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;


@RestController
@RequestMapping("/api/settings")
@CrossOrigin(
    origins = "http://localhost:5173",
    allowCredentials = "true"
)
public class UserSettingsController {

    private final UserSettingsService userSettingsService;

    public UserSettingsController(
            UserSettingsService userSettingsService) {
        this.userSettingsService = userSettingsService;
    }

    // GET PROFILE
    @GetMapping("/profile")
    public ResponseEntity<UserSettingsResponse> getProfile(
            HttpSession session) {

        Long userId = getUserId(session);

        return ResponseEntity.ok(
                userSettingsService.getProfile(userId)
        );
    }

    // UPDATE USERNAME
    @PutMapping("/username")
    public ResponseEntity<UserSettingsResponse> updateUsername(
            @Valid @RequestBody UpdateUsernameRequest request,
            HttpSession session) {

        Long userId = getUserId(session);

        UserSettingsResponse updatedUser =
                userSettingsService.updateUsername(
                        userId,
                        request.username()
                );

        // Keep the session username updated.
        session.setAttribute("username", updatedUser.username());

        return ResponseEntity.ok(updatedUser);
    }

    // CHANGE PASSWORD
    @PutMapping("/password")
    public ResponseEntity<Map<String, String>> changePassword(
            @Valid @RequestBody ChangePasswordRequest request,
            HttpSession session) {

        Long userId = getUserId(session);

        userSettingsService.changePassword(
                userId,
                request.currentPassword(),
                request.newPassword()
        );

        return ResponseEntity.ok(
                Map.of("message", "Password changed successfully.")
        );
    }

    // DELETE USER ACCOUNT
    @DeleteMapping("/account")
    public ResponseEntity<Map<String, String>> deleteAccount(
            @Valid @RequestBody DeleteAccountRequest request,
            HttpSession session) {

        Long userId = getUserId(session);

        userSettingsService.deleteAccount(
                userId,
                request.currentPassword()
        );

        // Log out the user after successful deletion.
        session.invalidate();

        return ResponseEntity.ok(
                Map.of("message", "Your account has been deleted successfully.")
        );
    }

    // CHECK LOGGED-IN USER
    private Long getUserId(HttpSession session) {

        Long userId = (Long) session.getAttribute("userId");

        if (userId == null) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.UNAUTHORIZED,
                    "Please log in first."
            );
        }

        return userId;
    }

    // REQUEST DTOs
    public record UpdateUsernameRequest(
            @NotBlank
            @Size(max = 50)
            String username
    ) {}

    public record ChangePasswordRequest(
            @NotBlank
            String currentPassword,

            @NotBlank
            @Size(min = 8)
            String newPassword
    ) {}

    public record DeleteAccountRequest(
            @NotBlank
            String currentPassword
    ) {}
}
