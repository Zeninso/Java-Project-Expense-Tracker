package com.expensetracker.controller;

import java.util.List;

import jakarta.servlet.http.HttpSession;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.expensetracker.dto.SavingsGoalProgressResponse;
import com.expensetracker.service.SavingsGoalProgressService;

@RestController
@RequestMapping("/api/dashboard")
public class SavingsGoalProgressController {

    private final SavingsGoalProgressService savingsGoalProgressService;

    public SavingsGoalProgressController(
            SavingsGoalProgressService savingsGoalProgressService) {
        this.savingsGoalProgressService = savingsGoalProgressService;
    }

    @GetMapping("/savings-goal-progress")
    public List<SavingsGoalProgressResponse> getSavingsGoalProgress(
            HttpSession session) {

        Long userId = (Long) session.getAttribute("userId");

        if (userId == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Please log in to view your savings goal progress."
            );
        }

        return savingsGoalProgressService.getSavingsGoalProgress(userId);
    }
}