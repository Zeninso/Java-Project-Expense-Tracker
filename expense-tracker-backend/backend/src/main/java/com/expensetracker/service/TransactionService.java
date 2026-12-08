
package com.expensetracker.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.expensetracker.dto.TransactionRequest;
import com.expensetracker.dto.TransactionResponse;
import com.expensetracker.entity.Transaction;
import com.expensetracker.entity.Transaction.TransactionType;
import com.expensetracker.repository.TransactionRepository;

@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final JdbcTemplate jdbcTemplate;

    public TransactionService(
            TransactionRepository transactionRepository,
            JdbcTemplate jdbcTemplate) {
        this.transactionRepository = transactionRepository;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Transactional
    public Transaction addTransaction(Long userId, TransactionRequest request) {

        TransactionType type = parseType(request.type());
        Long categoryId = findCategory(request.category(), type, userId);

        Transaction transaction = new Transaction();

        transaction.setUserId(userId);
        transaction.setCategoryId(categoryId);
        transaction.setType(type);
        transaction.setAmount(request.amount());
        transaction.setDescription(request.description());
        transaction.setTransactionDate(request.transactionDate());
        transaction.setPaymentMethod(request.paymentMethod());

        return transactionRepository.save(transaction);
    }

    @Transactional
    public Transaction updateTransaction(
            Long userId,
            Long transactionId,
            TransactionRequest request) {

        Transaction transaction = transactionRepository
            .findByIdAndUserId(transactionId, userId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Transaction not found."
            ));

        TransactionType type = parseType(request.type());
        Long categoryId = findCategory(request.category(), type, userId);

        transaction.setType(type);
        transaction.setCategoryId(categoryId);
        transaction.setAmount(request.amount());
        transaction.setDescription(request.description());
        transaction.setTransactionDate(request.transactionDate());
        transaction.setPaymentMethod(request.paymentMethod());

        return transactionRepository.save(transaction);
    }

    @Transactional
    public void deleteTransaction(Long userId, Long transactionId) {

        Transaction transaction = transactionRepository
            .findByIdAndUserId(transactionId, userId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Transaction not found."
            ));

        transactionRepository.delete(transaction);
    }

    public List<TransactionResponse> getTransactions(Long userId) {

        List<Transaction> transactions =
            transactionRepository
                .findByUserIdOrderByTransactionDateDescCreatedAtDesc(userId);

        return transactions.stream().map(transaction -> {

            String categoryName = "";

            if (transaction.getCategoryId() != null) {
                List<String> names = jdbcTemplate.query(
                    "SELECT name FROM categories WHERE id = ?",
                    (rs, rowNum) -> rs.getString("name"),
                    transaction.getCategoryId()
                );

                if (!names.isEmpty()) {
                    categoryName = names.get(0);
                }
            }

            return new TransactionResponse(
                transaction.getId(),
                transaction.getType().name(),
                transaction.getAmount(),
                transaction.getCategoryId(),
                categoryName,
                transaction.getDescription(),
                transaction.getTransactionDate(),
                transaction.getPaymentMethod()
            );

        }).toList();
    }

    private TransactionType parseType(String value) {
        try {
            return TransactionType.valueOf(value.trim().toUpperCase());
        } catch (IllegalArgumentException | NullPointerException e) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Transaction type must be EXPENSE or INCOME."
            );
        }
    }

    private Long findCategory(
            String category,
            TransactionType type,
            Long userId) {

        if (category == null || category.isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Please select a category."
            );
        }

        List<Long> categoryIds = jdbcTemplate.query(
            """
            SELECT id
            FROM categories
            WHERE LOWER(name) = LOWER(?)
              AND type = ?
              AND (user_id = ? OR user_id IS NULL)
            ORDER BY CASE WHEN user_id = ? THEN 0 ELSE 1 END
            LIMIT 1
            """,
            (rs, rowNum) -> rs.getLong("id"),
            category.trim(),
            type.name(),
            userId,
            userId
        );

        if (categoryIds.isEmpty()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid category for this transaction type."
            );
        }

        return categoryIds.get(0);
    }
}
