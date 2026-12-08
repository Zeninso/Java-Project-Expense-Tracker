
package com.expensetracker.service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.expensetracker.dto.BudgetRequest;
import com.expensetracker.dto.BudgetResponse;
import com.expensetracker.entity.Budget;
import com.expensetracker.entity.BudgetCategory;
import com.expensetracker.entity.Category;
import com.expensetracker.entity.Transaction;
import com.expensetracker.repository.BudgetRepository;
import com.expensetracker.repository.BudgetCategoryRepository;
import com.expensetracker.repository.CategoryRepository;
import com.expensetracker.repository.TransactionRepository;

@Service
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final BudgetCategoryRepository budgetCategoryRepository;
    private final CategoryRepository categoryRepository;
    private final TransactionRepository transactionRepository;

    public BudgetService(
            BudgetRepository budgetRepository,
            BudgetCategoryRepository budgetCategoryRepository,
            CategoryRepository categoryRepository,
            TransactionRepository transactionRepository) {

        this.budgetRepository = budgetRepository;
        this.budgetCategoryRepository = budgetCategoryRepository;
        this.categoryRepository = categoryRepository;
        this.transactionRepository = transactionRepository;
    }

    // CREATE BUDGET
    @Transactional
    public BudgetResponse createBudget(
            Long userId,
            BudgetRequest request) {

        validateBudget(request);

        List<BudgetRequest.CategoryAllocationRequest> allocations =
                request.getAllocations();

        validateAllocations(userId, request.getAmount(), allocations);

        Budget budget = new Budget();

        budget.setUserId(userId);
        budget.setName(request.getName().trim());
        budget.setAmount(request.getAmount());
        budget.setStartDate(request.getStartDate());
        budget.setEndDate(request.getEndDate());

        Budget savedBudget = budgetRepository.save(budget);

        saveAllocations(savedBudget.getId(), allocations);

        return buildBudgetResponse(savedBudget, userId);
    }

    // GET ALL USER BUDGETS
    @Transactional(readOnly = true)
    public List<BudgetResponse> getUserBudgets(Long userId) {

        return budgetRepository.findByUserId(userId)
                .stream()
                .map(budget -> buildBudgetResponse(budget, userId))
                .toList();
    }

    // GET BUDGET BY ID
    @Transactional(readOnly = true)
    public BudgetResponse getBudgetById(
            Long budgetId,
            Long userId) {

        Budget budget = findUserBudget(budgetId, userId);

        return buildBudgetResponse(budget, userId);
    }

    
    
    // UPDATE BUDGET
    @Transactional
    public BudgetResponse updateBudget(
            Long budgetId,
            Long userId,
            BudgetRequest request) {

        Budget existingBudget = findUserBudget(budgetId, userId);

        validateBudget(request);

        validateAllocations(
                userId,
                request.getAmount(),
                request.getAllocations()
        );

        // Update budget details
        existingBudget.setName(request.getName().trim());
        existingBudget.setAmount(request.getAmount());
        existingBudget.setStartDate(request.getStartDate());
        existingBudget.setEndDate(request.getEndDate());

        Budget savedBudget = budgetRepository.save(existingBudget);

        // Delete existing category allocations
        budgetCategoryRepository.deleteByBudgetId(budgetId);

        // Synchronize database changes before inserting new allocations
        budgetCategoryRepository.flush();

        // Save updated category allocations
        saveAllocations(budgetId, request.getAllocations());

        // Return updated budget details
        return buildBudgetResponse(savedBudget, userId);
    }


    // DELETE BUDGET
    @Transactional
    public void deleteBudget(Long budgetId, Long userId) {

        Budget budget = findUserBudget(budgetId, userId);

        budgetCategoryRepository.deleteByBudgetId(budgetId);

        budgetRepository.delete(budget);
    }

    // FIND BUDGET BELONGING TO USER
    private Budget findUserBudget(Long budgetId, Long userId) {

        return budgetRepository.findByIdAndUserId(budgetId, userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Budget not found."
                ));
    }

    // VALIDATE BUDGET DETAILS
    private void validateBudget(BudgetRequest request) {

        if (request == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Budget details are required."
            );
        }

        if (request.getName() == null ||
                request.getName().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Budget name is required."
            );
        }

        if (request.getAmount() == null ||
                request.getAmount().compareTo(BigDecimal.ZERO) <= 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Budget amount must be greater than zero."
            );
        }

        if (request.getStartDate() == null ||
                request.getEndDate() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Start date and end date are required."
            );
        }

        if (request.getEndDate().isBefore(request.getStartDate())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "End date cannot be earlier than start date."
            );
        }
    }

    // VALIDATE CATEGORY ALLOCATIONS
    private void validateAllocations(
            Long userId,
            BigDecimal budgetAmount,
            List<BudgetRequest.CategoryAllocationRequest> allocations) {

        if (allocations == null || allocations.isEmpty()) {
            return;
        }

        BigDecimal totalAllocated = BigDecimal.ZERO;
        Set<Long> selectedCategories = new HashSet<>();

        for (BudgetRequest.CategoryAllocationRequest allocation : allocations) {

            if (allocation == null || allocation.getCategoryId() == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Please select a category."
                );
            }

            if (!selectedCategories.add(allocation.getCategoryId())) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "A category cannot be allocated more than once."
                );
            }

            if (allocation.getAllocatedAmount() == null ||
                    allocation.getAllocatedAmount()
                            .compareTo(BigDecimal.ZERO) <= 0) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Allocated amount must be greater than zero."
                );
            }

            Category category = categoryRepository
                    .findByIdAndType(
                            allocation.getCategoryId(),
                            Category.CategoryType.EXPENSE
                    )
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Invalid expense category."
                    ));

            if (category.getUserId() != null &&
                    !category.getUserId().equals(userId)) {

                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "You cannot use another user's category."
                );
            }

            totalAllocated = totalAllocated.add(
                    allocation.getAllocatedAmount()
            );
        }

        if (totalAllocated.compareTo(budgetAmount) > 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Total category allocations cannot exceed the budget amount."
            );
        }
    }

    // SAVE CATEGORY ALLOCATIONS
    private void saveAllocations(
            Long budgetId,
            List<BudgetRequest.CategoryAllocationRequest> allocations) {

        if (allocations == null || allocations.isEmpty()) {
            return;
        }

        for (BudgetRequest.CategoryAllocationRequest allocation : allocations) {

            BudgetCategory budgetCategory = new BudgetCategory();

            budgetCategory.setBudgetId(budgetId);
            budgetCategory.setCategoryId(allocation.getCategoryId());
            budgetCategory.setAllocatedAmount(
                    allocation.getAllocatedAmount()
            );

            budgetCategoryRepository.save(budgetCategory);
        }
    }

    // BUILD BUDGET RESPONSE WITH SPENDING CALCULATIONS
    private BudgetResponse buildBudgetResponse(
            Budget budget,
            Long userId) {

        List<Transaction> expenses = transactionRepository
                .findByUserIdAndTypeAndTransactionDateBetween(
                        userId,
                        Transaction.TransactionType.EXPENSE,
                        budget.getStartDate(),
                        budget.getEndDate()
                );

        BigDecimal totalSpent = expenses.stream()
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal remainingAmount =
                budget.getAmount().subtract(totalSpent);

        List<BudgetCategory> budgetAllocations =
                budgetCategoryRepository.findByBudgetId(budget.getId());

        List<BudgetResponse.CategoryAllocationResponse> allocationResponses =
                new ArrayList<>();

        BigDecimal totalAllocated = BigDecimal.ZERO;

        for (BudgetCategory allocation : budgetAllocations) {

            Category category = categoryRepository
                    .findByIdAndType(
                            allocation.getCategoryId(),
                            Category.CategoryType.EXPENSE
                    )
                    .orElse(null);

            String categoryName = category != null
                    ? category.getName()
                    : "Unknown Category";

            BigDecimal spentAmount = expenses.stream()
                    .filter(transaction ->
                            allocation.getCategoryId().equals(
                                    transaction.getCategoryId()
                            )
                    )
                    .map(Transaction::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            BigDecimal categoryRemaining =
                    allocation.getAllocatedAmount().subtract(spentAmount);

            BudgetResponse.CategoryAllocationResponse categoryResponse =
                    new BudgetResponse.CategoryAllocationResponse();

            categoryResponse.setCategoryId(allocation.getCategoryId());
            categoryResponse.setCategoryName(categoryName);
            categoryResponse.setAllocatedAmount(
                    allocation.getAllocatedAmount()
            );
            categoryResponse.setSpentAmount(spentAmount);
            categoryResponse.setRemainingAmount(categoryRemaining);

            allocationResponses.add(categoryResponse);

            totalAllocated = totalAllocated.add(
                    allocation.getAllocatedAmount()
            );
        }

        BudgetResponse response = new BudgetResponse();

        response.setId(budget.getId());
        response.setName(budget.getName());
        response.setAmount(budget.getAmount());
        response.setStartDate(budget.getStartDate());
        response.setEndDate(budget.getEndDate());
        response.setTotalSpent(totalSpent);
        response.setRemainingAmount(remainingAmount);
        response.setTotalAllocated(totalAllocated);
        response.setAllocations(allocationResponses);
        response.setCreatedAt(budget.getCreatedAt());

        return response;
    }
}
