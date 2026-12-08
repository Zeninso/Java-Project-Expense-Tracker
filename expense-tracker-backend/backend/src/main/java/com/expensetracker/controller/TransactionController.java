
package com.expensetracker.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.expensetracker.dto.TransactionRequest;
import com.expensetracker.entity.Transaction;
import com.expensetracker.service.TransactionService;

import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    private final TransactionService transactionService;

    public TransactionController(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    private Long getUserId(HttpSession session) {
        return (Long) session.getAttribute("userId");
    }

    private ResponseEntity<?> unauthorized() {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
            .body(Map.of("message", "Please log in first."));
    }

    @PostMapping
    public ResponseEntity<?> addTransaction(
            @Valid @RequestBody TransactionRequest request,
            HttpSession session) {

        Long userId = getUserId(session);
        if (userId == null) return unauthorized();

        Transaction saved =
            transactionService.addTransaction(userId, request);

        return ResponseEntity.status(HttpStatus.CREATED).body(
            Map.of(
                "message", "Transaction saved successfully!",
                "id", saved.getId()
            )
        );
    }

    @GetMapping
    public ResponseEntity<?> getTransactions(HttpSession session) {

        Long userId = getUserId(session);
        if (userId == null) return unauthorized();

        return ResponseEntity.ok(
            transactionService.getTransactions(userId)
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateTransaction(
            @PathVariable Long id,
            @Valid @RequestBody TransactionRequest request,
            HttpSession session) {

        Long userId = getUserId(session);
        if (userId == null) return unauthorized();

        Transaction updated =
            transactionService.updateTransaction(userId, id, request);

        return ResponseEntity.ok(
            Map.of("message", "Transaction updated successfully!")
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteTransaction(
            @PathVariable Long id,
            HttpSession session) {

        Long userId = getUserId(session);
        if (userId == null) return unauthorized();

        transactionService.deleteTransaction(userId, id);

        return ResponseEntity.ok(
            Map.of("message", "Transaction deleted successfully!")
        );
    }
}
