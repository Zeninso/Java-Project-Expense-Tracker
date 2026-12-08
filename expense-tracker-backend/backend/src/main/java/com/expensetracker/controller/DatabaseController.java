package com.expensetracker.controller;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.SQLException;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class DatabaseController {

    private final DataSource dataSource;

    public DatabaseController(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    @GetMapping("/api/database-test")
    public String testDatabase() {

        try (Connection connection = dataSource.getConnection()) {

            if (connection.isValid(2)) {
                return "Successfully connected to Expense Tracker MySQL Database!";
            }

            return "Database connection failed.";

        } catch (SQLException e) {

            return "Database Error: " + e.getMessage();
        }
    }
}