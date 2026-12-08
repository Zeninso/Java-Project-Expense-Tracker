
package com.expensetracker.service;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.expensetracker.dto.UserSettingsResponse;
import com.expensetracker.entity.User;
import com.expensetracker.repository.UserRepository;
import com.expensetracker.repository.TransactionRepository;
import com.expensetracker.repository.BudgetRepository;
import com.expensetracker.repository.BudgetCategoryRepository;
import com.expensetracker.repository.SavingsGoalRepository;
import com.expensetracker.repository.CategoryRepository;

@Service
public class UserSettingsService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final TransactionRepository transactionRepository;
    private final BudgetRepository budgetRepository;
    private final BudgetCategoryRepository budgetCategoryRepository;
    private final SavingsGoalRepository savingsGoalRepository;
    private final CategoryRepository categoryRepository;

    public UserSettingsService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            TransactionRepository transactionRepository,
            BudgetRepository budgetRepository,
            BudgetCategoryRepository budgetCategoryRepository,
            SavingsGoalRepository savingsGoalRepository,
            CategoryRepository categoryRepository) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.transactionRepository = transactionRepository;
        this.budgetRepository = budgetRepository;
        this.budgetCategoryRepository = budgetCategoryRepository;
        this.savingsGoalRepository = savingsGoalRepository;
        this.categoryRepository = categoryRepository;
    }

    // GET USER PROFILE
    @Transactional(readOnly = true)
    public UserSettingsResponse getProfile(Long userId) {

        User user = findUser(userId);

        return toResponse(user);
    }

    // CHANGE USERNAME
    @Transactional
    public UserSettingsResponse updateUsername(
            Long userId,
            String newUsername) {

        User user = findUser(userId);

        String username = newUsername == null
                ? ""
                : newUsername.trim();

        if (username.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Username cannot be empty."
            );
        }

        if (username.length() > 50) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Username cannot exceed 50 characters."
            );
        }

        if (userRepository.existsByUsernameAndIdNot(
                username, userId)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Username is already taken."
            );
        }

        user.setUsername(username);

        User updatedUser = userRepository.save(user);

        return toResponse(updatedUser);
    }

    // CHANGE PASSWORD
    @Transactional
    public void changePassword(
            Long userId,
            String currentPassword,
            String newPassword) {

        User user = findUser(userId);

        if (user.getPasswordHash() == null ||
                !passwordEncoder.matches(
                        currentPassword,
                        user.getPasswordHash())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Current password is incorrect."
            );
        }

        if (newPassword == null || newPassword.length() < 8) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "New password must contain at least 8 characters."
            );
        }

        user.setPasswordHash(
                passwordEncoder.encode(newPassword)
        );

        userRepository.save(user);
    }

    // DELETE USER ACCOUNT
    @Transactional
    public void deleteAccount(
            Long userId,
            String currentPassword) {

        User user = findUser(userId);

        // Verify the current password first.
        if (user.getPasswordHash() == null ||
                !passwordEncoder.matches(
                        currentPassword,
                        user.getPasswordHash())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Incorrect password. Account deletion cancelled."
            );
        }

        // 1. Delete user's transactions.
        transactionRepository.deleteByUserId(userId);

        // 2. Delete budget-category allocations first.
        var budgets = budgetRepository.findByUserId(userId);

        for (var budget : budgets) {
            budgetCategoryRepository.deleteByBudgetId(
                    budget.getId()
            );
        }

        // 3. Delete user's budgets.
        budgetRepository.deleteByUserId(userId);

        // 4. Delete user's savings goals.
        savingsGoalRepository.deleteByUserId(userId);

        // 5. Delete categories owned by this user.
        categoryRepository.deleteByUserId(userId);

        // 6. Finally, delete the user account.
        userRepository.delete(user);
    }

    // FIND USER
    private User findUser(Long userId) {

        return userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User account not found."
                ));
    }

    // CONVERT USER TO RESPONSE DTO
    private UserSettingsResponse toResponse(User user) {

        return new UserSettingsResponse(
                user.getId(),
                user.getFirstName(),
                user.getLastName(),
                user.getUsername(),
                user.getEmail(),
                user.getCreatedAt()
        );
    }
}
