
package com.expensetracker.controller;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import jakarta.servlet.http.HttpSession;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.expensetracker.dto.SavingsGoalRequest;
import com.expensetracker.dto.SavingsGoalResponse;
import com.expensetracker.service.SavingsGoalService;

@RestController
@RequestMapping("/api/savings-goals")
@CrossOrigin(
    origins = "http://localhost:5173",
    allowCredentials = "true"
)
public class SavingsGoalController {

    private final SavingsGoalService savingsGoalService;

    public SavingsGoalController(SavingsGoalService savingsGoalService) {
        this.savingsGoalService = savingsGoalService;
    }

    // GET ALL SAVINGS GOALS
    @GetMapping
    public ResponseEntity<?> getAllGoals(HttpSession session) {

        Long userId = getUserId(session);

        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Please log in first."));
        }

        List<SavingsGoalResponse> goals =
                savingsGoalService.getAllGoals(userId);

        return ResponseEntity.ok(goals);
    }

    // CREATE SAVINGS GOAL
    @PostMapping
    public ResponseEntity<?> createGoal(
            @RequestBody SavingsGoalRequest request,
            HttpSession session) {

        Long userId = getUserId(session);

        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Please log in first."));
        }

        try {
            SavingsGoalResponse response =
                    savingsGoalService.createGoal(userId, request);

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(response);

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // UPDATE SAVINGS GOAL
    @PutMapping("/{id}")
    public ResponseEntity<?> updateGoal(
            @PathVariable Long id,
            @RequestBody SavingsGoalRequest request,
            HttpSession session) {

        Long userId = getUserId(session);

        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Please log in first."));
        }

        try {
            SavingsGoalResponse response =
                    savingsGoalService.updateGoal(id, userId, request);

            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // ADD SAVINGS
    @PatchMapping("/{id}/add")
    public ResponseEntity<?> addSavings(
            @PathVariable Long id,
            @RequestBody Map<String, BigDecimal> request,
            HttpSession session) {

        Long userId = getUserId(session);

        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Please log in first."));
        }

        try {
            BigDecimal amount = request.get("amount");

            SavingsGoalResponse response =
                    savingsGoalService.addSavings(id, userId, amount);

            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // DELETE SAVINGS GOAL
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteGoal(
            @PathVariable Long id,
            HttpSession session) {

        Long userId = getUserId(session);

        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Please log in first."));
        }

        try {
            savingsGoalService.deleteGoal(id, userId);

            return ResponseEntity.ok(
                    Map.of("message", "Savings goal deleted successfully.")
            );

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // GET LOGGED-IN USER ID FROM SESSION
    private Long getUserId(HttpSession session) {

        Object userId = session.getAttribute("userId");

        if (userId instanceof Number) {
            return ((Number) userId).longValue();
        }

        return null;
    }
}
