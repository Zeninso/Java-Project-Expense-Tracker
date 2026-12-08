
package com.expensetracker.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record TransactionResponse(
    Long id,
    String type,
    BigDecimal amount,
    Long categoryId,
    String category,
    String description,
    LocalDate transactionDate,
    String paymentMethod
) {}
