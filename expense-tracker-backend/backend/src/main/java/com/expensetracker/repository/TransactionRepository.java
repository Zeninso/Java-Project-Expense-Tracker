
package com.expensetracker.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.expensetracker.entity.Transaction;
import java.math.BigDecimal;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    List<Transaction> findByUserIdOrderByTransactionDateDescCreatedAtDesc(Long userId);

    Optional<Transaction> findByIdAndUserId(Long id, Long userId);

    List<Transaction> findByUserIdAndTypeAndTransactionDateBetween(
            Long userId,
            Transaction.TransactionType type,
            LocalDate startDate,
            LocalDate endDate
    );

    List<Transaction> findByUserIdAndCategoryIdAndTypeAndTransactionDateBetween(
            Long userId,
            Long categoryId,
            Transaction.TransactionType type,
            LocalDate startDate,
            LocalDate endDate
    );
    // REPORT: TOTAL AMOUNT BY TRANSACTION TYPE
    @Query("""
        SELECT COALESCE(SUM(t.amount), 0)
        FROM Transaction t
        WHERE t.userId = :userId
        AND t.type = :type
        AND t.transactionDate BETWEEN :startDate AND :endDate
    """)
    BigDecimal getTotalByUserAndTypeAndDateRange(
            @Param("userId") Long userId,
            @Param("type") Transaction.TransactionType type,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );

    // DASHBOARD: EXPENSE BREAKDOWN BY CATEGORY
        @Query("""
        SELECT t.categoryId, SUM(t.amount)
        FROM Transaction t
        WHERE t.userId = :userId
        AND t.type = com.expensetracker.entity.Transaction.TransactionType.EXPENSE
        AND t.transactionDate BETWEEN :startDate AND :endDate
        GROUP BY t.categoryId
        """)
        List<Object[]> getExpenseBreakdownByCategory(
                @Param("userId") Long userId,
                @Param("startDate") LocalDate startDate,
                @Param("endDate") LocalDate endDate
        );
    // REPORT: COUNT TRANSACTIONS WITHIN DATE RANGE
    long countByUserIdAndTransactionDateBetween(
            Long userId,
            LocalDate startDate,
            LocalDate endDate
    );
    // DELETE ALL TRANSACTIONS BELONGING TO A USER
    void deleteByUserId(Long userId);
}
