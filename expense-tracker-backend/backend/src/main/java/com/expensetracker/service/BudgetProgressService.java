package com.expensetracker.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

import org.springframework.stereotype.Service;

import com.expensetracker.dto.BudgetProgressResponse;
import com.expensetracker.entity.Budget;
import com.expensetracker.entity.Transaction;
import com.expensetracker.repository.BudgetRepository;
import com.expensetracker.repository.TransactionRepository;

@Service
public class BudgetProgressService {

    private final BudgetRepository budgetRepository;
    private final TransactionRepository transactionRepository;

    public BudgetProgressService(
            BudgetRepository budgetRepository,
            TransactionRepository transactionRepository) {
        this.budgetRepository = budgetRepository;
        this.transactionRepository = transactionRepository;
    }

    public List<BudgetProgressResponse> getBudgetProgress(Long userId) {

        List<Budget> budgets = budgetRepository.findByUserId(userId);

        return budgets.stream().map(budget -> {

            BigDecimal spentAmount =
                    transactionRepository.getTotalByUserAndTypeAndDateRange(
                            userId,
                            Transaction.TransactionType.EXPENSE,
                            budget.getStartDate(),
                            budget.getEndDate()
                    );

            if (spentAmount == null) {
                spentAmount = BigDecimal.ZERO;
            }

            BigDecimal remainingAmount =
                    budget.getAmount().subtract(spentAmount);

            double percentageUsed = 0;

            if (budget.getAmount().compareTo(BigDecimal.ZERO) > 0) {
                percentageUsed = spentAmount
                        .multiply(BigDecimal.valueOf(100))
                        .divide(budget.getAmount(), 2, RoundingMode.HALF_UP)
                        .doubleValue();
            }

            return new BudgetProgressResponse(
                    budget.getId(),
                    budget.getName(),
                    budget.getAmount(),
                    spentAmount,
                    remainingAmount,
                    percentageUsed,
                    budget.getStartDate(),
                    budget.getEndDate()
            );

        }).toList();
    }
}