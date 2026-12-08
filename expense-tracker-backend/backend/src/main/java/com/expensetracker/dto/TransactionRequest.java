
package com.expensetracker.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record TransactionRequest(

    @NotBlank(message = "Transaction type is required.")
    String type,

    @NotNull(message = "Amount is required.")
    @DecimalMin(value = "0.01", message = "Amount must be greater than zero.")
    BigDecimal amount,

    @NotBlank(message = "Category is required.")
    String category,

    @Size(max = 255, message = "Description is too long.")
    String description,

    @NotNull(message = "Transaction date is required.")
    LocalDate transactionDate,

    String paymentMethod

) {}
