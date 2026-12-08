
package com.expensetracker.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.expensetracker.entity.BudgetCategory;

public interface BudgetCategoryRepository
        extends JpaRepository<BudgetCategory, Long> {

    List<BudgetCategory> findByBudgetId(Long budgetId);

    @Modifying(flushAutomatically = true)
    @Query("DELETE FROM BudgetCategory bc WHERE bc.budgetId = :budgetId")
    void deleteByBudgetId(@Param("budgetId") Long budgetId);
}
