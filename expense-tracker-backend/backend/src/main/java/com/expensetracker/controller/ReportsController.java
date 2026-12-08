
package com.expensetracker.controller;

import java.time.LocalDate;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.expensetracker.dto.ReportsResponse;
import com.expensetracker.service.ReportsService;

import jakarta.servlet.http.HttpSession;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(
    origins = "http://localhost:5173",
    allowCredentials = "true"
)
public class ReportsController {

    private final ReportsService reportsService;

    public ReportsController(ReportsService reportsService) {
        this.reportsService = reportsService;
    }

    @GetMapping
    public ResponseEntity<?> getReports(
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate,

            HttpSession session
    ) {

        Long userId = (Long) session.getAttribute("userId");

        if (userId == null) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("Please log in to view reports.");
        }

        try {
            ReportsResponse reports = reportsService.getReports(
                    userId,
                    startDate,
                    endDate
            );

            return ResponseEntity.ok(reports);

        } catch (IllegalArgumentException e) {
            return ResponseEntity
                    .badRequest()
                    .body(e.getMessage());
        }
    }
}
