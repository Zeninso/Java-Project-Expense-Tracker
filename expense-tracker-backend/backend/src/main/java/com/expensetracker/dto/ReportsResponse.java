
package com.expensetracker.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public class ReportsResponse {

    private LocalDate startDate;
    private LocalDate endDate;

    private BigDecimal totalIncome;
    private BigDecimal totalExpenses;
    private BigDecimal netBalance;

    private long transactionCount;

    public ReportsResponse(
            LocalDate startDate,
            LocalDate endDate,
            BigDecimal totalIncome,
            BigDecimal totalExpenses,
            BigDecimal netBalance,
            long transactionCount
    ) {
        this.startDate = startDate;
        this.endDate = endDate;
        this.totalIncome = totalIncome;
        this.totalExpenses = totalExpenses;
        this.netBalance = netBalance;
        this.transactionCount = transactionCount;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public BigDecimal getTotalIncome() {
        return totalIncome;
    }

    public BigDecimal getTotalExpenses() {
        return totalExpenses;
    }

    public BigDecimal getNetBalance() {
        return netBalance;
    }

    public long getTransactionCount() {
        return transactionCount;
    }
}
