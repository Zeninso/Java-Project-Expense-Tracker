
package com.expensetracker.service;

import java.math.BigDecimal;
import java.time.LocalDate;

import org.springframework.stereotype.Service;

import com.expensetracker.dto.ReportsResponse;
import com.expensetracker.entity.Transaction;
import com.expensetracker.repository.TransactionRepository;

@Service
public class ReportsService {

    private final TransactionRepository transactionRepository;

    public ReportsService(TransactionRepository transactionRepository) {
        this.transactionRepository = transactionRepository;
    }

    public ReportsResponse getReports(
            Long userId,
            LocalDate startDate,
            LocalDate endDate
    ) {

        if (startDate == null || endDate == null) {
            throw new IllegalArgumentException(
                    "Start date and end date are required."
            );
        }

        if (endDate.isBefore(startDate)) {
            throw new IllegalArgumentException(
                    "End date cannot be earlier than start date."
            );
        }

        // GET TOTAL INCOME
        BigDecimal totalIncome =
                transactionRepository.getTotalByUserAndTypeAndDateRange(
                        userId,
                        Transaction.TransactionType.INCOME,
                        startDate,
                        endDate
                );

        // GET TOTAL EXPENSES
        BigDecimal totalExpenses =
                transactionRepository.getTotalByUserAndTypeAndDateRange(
                        userId,
                        Transaction.TransactionType.EXPENSE,
                        startDate,
                        endDate
                );

        // CALCULATE NET BALANCE
        BigDecimal netBalance = totalIncome.subtract(totalExpenses);

        // GET TRANSACTION COUNT
        long transactionCount =
                transactionRepository.countByUserIdAndTransactionDateBetween(
                        userId,
                        startDate,
                        endDate
                );

        return new ReportsResponse(
                startDate,
                endDate,
                totalIncome,
                totalExpenses,
                netBalance,
                transactionCount
        );
    }
}
