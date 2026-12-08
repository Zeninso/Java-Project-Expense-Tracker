
package com.expensetracker.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.expensetracker.entity.SavingsGoal;

public interface SavingsGoalRepository
        extends JpaRepository<SavingsGoal, Long> {

    // Get all savings goals belonging to a specific user
    List<SavingsGoal> findByUserId(Long userId);

    // Find a specific savings goal owned by a specific user
    Optional<SavingsGoal> findByIdAndUserId(Long id, Long userId);

    // Delete all savings goals belonging to a specific user
    void deleteByUserId(Long userId);
}
