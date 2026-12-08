package com.expensetracker.controller;

import java.util.List;

import jakarta.servlet.http.HttpSession;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.expensetracker.dto.BudgetProgressResponse;
import com.expensetracker.service.BudgetProgressService;

@RestController
@RequestMapping("/api/dashboard")
public class BudgetProgressController {

    private final BudgetProgressService budgetProgressService;

    public BudgetProgressController(BudgetProgressService budgetProgressService) {
        this.budgetProgressService = budgetProgressService;
    }

    @GetMapping("/budget-progress")
    public List<BudgetProgressResponse> getBudgetProgress(HttpSession session) {

        Long userId = (Long) session.getAttribute("userId");

        if (userId == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Please log in to view your budget progress."
            );
        }

        return budgetProgressService.getBudgetProgress(userId);
    }
}