
package com.expensetracker.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.expensetracker.dto.BudgetRequest;
import com.expensetracker.service.BudgetService;

import jakarta.servlet.http.HttpSession;

@RestController
@RequestMapping("/api/budgets")
public class BudgetController {

    private final BudgetService budgetService;

    public BudgetController(BudgetService budgetService) {
        this.budgetService = budgetService;
    }

    private Long getUserId(HttpSession session) {
        return (Long) session.getAttribute("userId");
    }

    private ResponseEntity<?> unauthorized() {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("message", "Please log in first."));
    }

    // CREATE BUDGET
    @PostMapping
    public ResponseEntity<?> createBudget(
            @RequestBody BudgetRequest request,
            HttpSession session) {

        Long userId = getUserId(session);

        if (userId == null) return unauthorized();

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(budgetService.createBudget(userId, request));
    }

    // GET ALL BUDGETS
    @GetMapping
    public ResponseEntity<?> getBudgets(HttpSession session) {

        Long userId = getUserId(session);

        if (userId == null) return unauthorized();

        return ResponseEntity.ok(
                budgetService.getUserBudgets(userId)
        );
    }

    // GET ONE BUDGET
    @GetMapping("/{id}")
    public ResponseEntity<?> getBudget(
            @PathVariable Long id,
            HttpSession session) {

        Long userId = getUserId(session);

        if (userId == null) return unauthorized();

        return ResponseEntity.ok(
                budgetService.getBudgetById(id, userId)
        );
    }

    // UPDATE BUDGET
    @PutMapping("/{id}")
    public ResponseEntity<?> updateBudget(
            @PathVariable Long id,
            @RequestBody BudgetRequest request,
            HttpSession session) {

        Long userId = getUserId(session);

        if (userId == null) return unauthorized();

        return ResponseEntity.ok(
                budgetService.updateBudget(id, userId, request)
        );
    }

    // DELETE BUDGET
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteBudget(
            @PathVariable Long id,
            HttpSession session) {

        Long userId = getUserId(session);

        if (userId == null) return unauthorized();

        budgetService.deleteBudget(id, userId);

        return ResponseEntity.ok(
                Map.of("message", "Budget deleted successfully!")
        );
    }
}
