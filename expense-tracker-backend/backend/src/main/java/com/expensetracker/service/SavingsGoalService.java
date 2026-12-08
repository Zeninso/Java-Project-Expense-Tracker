
package com.expensetracker.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.expensetracker.dto.SavingsGoalRequest;
import com.expensetracker.dto.SavingsGoalResponse;
import com.expensetracker.entity.SavingsGoal;
import com.expensetracker.repository.SavingsGoalRepository;

@Service
public class SavingsGoalService {

    private final SavingsGoalRepository savingsGoalRepository;

    public SavingsGoalService(SavingsGoalRepository savingsGoalRepository) {
        this.savingsGoalRepository = savingsGoalRepository;
    }

    // GET ALL SAVINGS GOALS
    public List<SavingsGoalResponse> getAllGoals(Long userId) {

        return savingsGoalRepository.findByUserId(userId)
                .stream()
                .map(this::buildResponse)
                .toList();
    }

    // CREATE SAVINGS GOAL
    @Transactional
    public SavingsGoalResponse createGoal(
            Long userId,
            SavingsGoalRequest request) {

        validateGoal(request);

        SavingsGoal goal = new SavingsGoal();

        goal.setUserId(userId);
        goal.setName(request.getName().trim());
        goal.setTargetAmount(request.getTargetAmount());

        BigDecimal currentAmount = request.getCurrentAmount() != null
                ? request.getCurrentAmount()
                : BigDecimal.ZERO;

        validateCurrentAmount(currentAmount);

        goal.setCurrentAmount(currentAmount);
        goal.setTargetDate(request.getTargetDate());

        updateStatus(goal);

        SavingsGoal savedGoal = savingsGoalRepository.save(goal);

        return buildResponse(savedGoal);
    }

    // UPDATE SAVINGS GOAL
    @Transactional
    public SavingsGoalResponse updateGoal(
            Long goalId,
            Long userId,
            SavingsGoalRequest request) {

        validateGoal(request);

        SavingsGoal goal = findUserGoal(goalId, userId);

        goal.setName(request.getName().trim());
        goal.setTargetAmount(request.getTargetAmount());
        goal.setTargetDate(request.getTargetDate());

        if (request.getCurrentAmount() != null) {
            validateCurrentAmount(request.getCurrentAmount());
            goal.setCurrentAmount(request.getCurrentAmount());
        }

        updateStatus(goal);

        SavingsGoal updatedGoal = savingsGoalRepository.save(goal);

        return buildResponse(updatedGoal);
    }

    // ADD MONEY TO SAVINGS GOAL
    @Transactional
    public SavingsGoalResponse addSavings(
            Long goalId,
            Long userId,
            BigDecimal amount) {

        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException(
                    "Savings amount must be greater than zero."
            );
        }

        SavingsGoal goal = findUserGoal(goalId, userId);

        BigDecimal updatedAmount = goal.getCurrentAmount().add(amount);

        goal.setCurrentAmount(updatedAmount);

        updateStatus(goal);

        SavingsGoal savedGoal = savingsGoalRepository.save(goal);

        return buildResponse(savedGoal);
    }

    // DELETE SAVINGS GOAL
    @Transactional
    public void deleteGoal(Long goalId, Long userId) {

        SavingsGoal goal = findUserGoal(goalId, userId);

        savingsGoalRepository.delete(goal);
    }

    // FIND GOAL BELONGING TO USER
    private SavingsGoal findUserGoal(Long goalId, Long userId) {

        return savingsGoalRepository.findByIdAndUserId(goalId, userId)
                .orElseThrow(() -> new RuntimeException(
                        "Savings goal not found."
                ));
    }

    // VALIDATE GOAL DETAILS
    private void validateGoal(SavingsGoalRequest request) {

        if (request.getName() == null || request.getName().isBlank()) {
            throw new IllegalArgumentException(
                    "Savings goal name is required."
            );
        }

        if (request.getName().trim().length() > 100) {
            throw new IllegalArgumentException(
                    "Savings goal name cannot exceed 100 characters."
            );
        }

        if (request.getTargetAmount() == null
                || request.getTargetAmount().compareTo(BigDecimal.ZERO) <= 0) {

            throw new IllegalArgumentException(
                    "Target amount must be greater than zero."
            );
        }

        if (request.getTargetAmount().precision() > 12
                || request.getTargetAmount().scale() > 2) {
            throw new IllegalArgumentException(
                    "Target amount must fit the database's 12-digit, 2-decimal format."
            );
        }
    }

    // VALIDATE CURRENT SAVINGS
    private void validateCurrentAmount(BigDecimal amount) {

        if (amount.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException(
                    "Current savings cannot be negative."
            );
        }

        if (amount.precision() > 12 || amount.scale() > 2) {
            throw new IllegalArgumentException(
                    "Current savings must fit the database's 12-digit, 2-decimal format."
            );
        }
    }

    // AUTOMATICALLY UPDATE GOAL STATUS
    private void updateStatus(SavingsGoal goal) {

        if (goal.getCurrentAmount().compareTo(
                goal.getTargetAmount()) >= 0) {

            goal.setStatus(SavingsGoal.GoalStatus.COMPLETED);

        } else {

            goal.setStatus(SavingsGoal.GoalStatus.IN_PROGRESS);
        }
    }

    // BUILD RESPONSE WITH CALCULATED PROGRESS
    private SavingsGoalResponse buildResponse(SavingsGoal goal) {

        BigDecimal targetAmount = goal.getTargetAmount();
        BigDecimal currentAmount = goal.getCurrentAmount();

        BigDecimal remainingAmount = targetAmount
                .subtract(currentAmount)
                .max(BigDecimal.ZERO);

        double progress = currentAmount
                .multiply(BigDecimal.valueOf(100))
                .divide(targetAmount, 2, RoundingMode.HALF_UP)
                .doubleValue();

        progress = Math.min(progress, 100.0);

        return new SavingsGoalResponse(
                goal.getId(),
                goal.getName(),
                targetAmount,
                currentAmount,
                remainingAmount,
                progress,
                goal.getTargetDate(),
                goal.getStatus(),
                goal.getCreatedAt()
        );
    }
}
