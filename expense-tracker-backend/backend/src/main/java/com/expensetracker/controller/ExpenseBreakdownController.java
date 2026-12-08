package com.expensetracker.controller;

import java.time.LocalDate;
import java.util.List;

import jakarta.servlet.http.HttpSession;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.expensetracker.dto.ExpenseBreakdownResponse;
import com.expensetracker.service.ExpenseBreakdownService;

@RestController
@RequestMapping("/api/dashboard")
public class ExpenseBreakdownController {

    private final ExpenseBreakdownService expenseBreakdownService;

    public ExpenseBreakdownController(
            ExpenseBreakdownService expenseBreakdownService
    ) {
        this.expenseBreakdownService = expenseBreakdownService;
    }

    @GetMapping("/expense-breakdown")
    public List<ExpenseBreakdownResponse> getExpenseBreakdown(
            HttpSession session,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate
    ) {

        Long userId = (Long) session.getAttribute("userId");

        if (userId == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Please log in to view your expense breakdown."
            );
        }

        if (startDate.isAfter(endDate)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Start date must not be after end date."
            );
        }

        return expenseBreakdownService.getExpenseBreakdown(
                userId,
                startDate,
                endDate
        );
    }
}