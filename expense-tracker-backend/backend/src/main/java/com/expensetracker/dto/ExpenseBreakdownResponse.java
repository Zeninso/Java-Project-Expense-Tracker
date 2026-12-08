package com.expensetracker.dto;

import java.math.BigDecimal;

public record ExpenseBreakdownResponse(
        Long categoryId,
        String categoryName,
        BigDecimal totalAmount
) {
}