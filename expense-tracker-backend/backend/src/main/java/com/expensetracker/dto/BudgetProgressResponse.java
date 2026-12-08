package com.expensetracker.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record BudgetProgressResponse(
        Long budgetId,
        String budgetName,
        BigDecimal budgetAmount,
        BigDecimal spentAmount,
        BigDecimal remainingAmount,
        double percentageUsed,
        LocalDate startDate,
        LocalDate endDate
) {
}