
package com.expensetracker.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.expensetracker.entity.Category;

public interface CategoryRepository extends JpaRepository<Category, Long> {

    List<Category> findByUserIdOrUserIdIsNull(Long userId);

    Optional<Category> findByIdAndType(Long id, Category.CategoryType type);

    @Query("SELECT c FROM Category c WHERE c.type = :type AND (c.userId = :userId OR c.userId IS NULL)")
    List<Category> findAvailableCategoriesByTypeAndUserId(
            @Param("type") Category.CategoryType type,
            @Param("userId") Long userId
    );
    // Delete only categories created by a specific user
    void deleteByUserId(Long userId);
}
