package com.expensetracker.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record SavingsGoalProgressResponse(
        Long goalId,
        String goalName,
        BigDecimal targetAmount,
        BigDecimal currentAmount,
        BigDecimal remainingAmount,
        double percentageCompleted,
        LocalDate targetDate,
        String status
) {
}