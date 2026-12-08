package com.expensetracker.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.expensetracker.dto.ExpenseBreakdownResponse;
import com.expensetracker.entity.Category;
import com.expensetracker.entity.Transaction;
import com.expensetracker.repository.CategoryRepository;
import com.expensetracker.repository.TransactionRepository;

@Service
public class ExpenseBreakdownService {

    private final TransactionRepository transactionRepository;
    private final CategoryRepository categoryRepository;

    public ExpenseBreakdownService(
            TransactionRepository transactionRepository,
            CategoryRepository categoryRepository
    ) {
        this.transactionRepository = transactionRepository;
        this.categoryRepository = categoryRepository;
    }

    public List<ExpenseBreakdownResponse> getExpenseBreakdown(
            Long userId,
            LocalDate startDate,
            LocalDate endDate
    ) {

        List<Object[]> results =
                transactionRepository.getExpenseBreakdownByCategory(
                        userId,
                        startDate,
                        endDate
                );

        Map<Long, String> categoryNames =
                categoryRepository.findByUserIdOrUserIdIsNull(userId)
                        .stream()
                        .collect(Collectors.toMap(
                                Category::getId,
                                Category::getName
                        ));

        return results.stream()
                .map(row -> {
                    Long categoryId = (Long) row[0];
                    BigDecimal totalAmount = (BigDecimal) row[1];

                    String categoryName =
                            categoryNames.getOrDefault(
                                    categoryId,
                                    "Uncategorized"
                            );

                    return new ExpenseBreakdownResponse(
                            categoryId,
                            categoryName,
                            totalAmount
                    );
                })
                .toList();
    }
}