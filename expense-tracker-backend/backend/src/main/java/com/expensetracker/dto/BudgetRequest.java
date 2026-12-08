
package com.expensetracker.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class BudgetRequest {

    private String name;
    private BigDecimal amount;
    private LocalDate startDate;
    private LocalDate endDate;
    private List<CategoryAllocationRequest> allocations;

    public BudgetRequest() {
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public void setEndDate(LocalDate endDate) {
        this.endDate = endDate;
    }

    public List<CategoryAllocationRequest> getAllocations() {
        return allocations;
    }

    public void setAllocations(List<CategoryAllocationRequest> allocations) {
        this.allocations = allocations;
    }

    public static class CategoryAllocationRequest {

        private Long categoryId;
        private BigDecimal allocatedAmount;

        public CategoryAllocationRequest() {
        }

        public Long getCategoryId() {
            return categoryId;
        }

        public void setCategoryId(Long categoryId) {
            this.categoryId = categoryId;
        }

        public BigDecimal getAllocatedAmount() {
            return allocatedAmount;
        }

        public void setAllocatedAmount(BigDecimal allocatedAmount) {
            this.allocatedAmount = allocatedAmount;
        }
    }
}
