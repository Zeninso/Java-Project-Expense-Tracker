package com.expensetracker.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

import org.springframework.stereotype.Service;

import com.expensetracker.dto.SavingsGoalProgressResponse;
import com.expensetracker.entity.SavingsGoal;
import com.expensetracker.repository.SavingsGoalRepository;

@Service
public class SavingsGoalProgressService {

    private final SavingsGoalRepository savingsGoalRepository;

    public SavingsGoalProgressService(
            SavingsGoalRepository savingsGoalRepository) {
        this.savingsGoalRepository = savingsGoalRepository;
    }

    public List<SavingsGoalProgressResponse> getSavingsGoalProgress(Long userId) {

        List<SavingsGoal> goals = savingsGoalRepository.findByUserId(userId);

        return goals.stream().map(goal -> {

            BigDecimal targetAmount = goal.getTargetAmount();
            BigDecimal currentAmount = goal.getCurrentAmount() == null
                    ? BigDecimal.ZERO
                    : goal.getCurrentAmount();

            BigDecimal remainingAmount = targetAmount.subtract(currentAmount);

            double percentageCompleted = 0;

            if (targetAmount.compareTo(BigDecimal.ZERO) > 0) {
                percentageCompleted = currentAmount
                        .multiply(BigDecimal.valueOf(100))
                        .divide(targetAmount, 2, RoundingMode.HALF_UP)
                        .doubleValue();
            }

            return new SavingsGoalProgressResponse(
                    goal.getId(),
                    goal.getName(),
                    targetAmount,
                    currentAmount,
                    remainingAmount,
                    percentageCompleted,
                    goal.getTargetDate(),
                    goal.getStatus().name()
            );

        }).toList();
    }
}