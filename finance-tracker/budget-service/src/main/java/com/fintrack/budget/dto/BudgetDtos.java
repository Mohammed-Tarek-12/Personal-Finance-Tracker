package com.fintrack.budget.dto;

import com.fintrack.budget.model.BudgetCategory;
import com.fintrack.budget.model.BudgetStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

public class BudgetDtos {

    @Data
    public static class CreateBudgetRequest {
        @NotBlank
        private String name;

        @NotNull
        private BudgetCategory category;

        @NotNull
        @DecimalMin("1.00")
        private BigDecimal limitAmount;

        @NotNull
        private LocalDate startDate;

        @NotNull
        private LocalDate endDate;
    }

    @Data
    public static class UpdateSpentRequest {
        @NotNull
        @DecimalMin("0.00")
        private BigDecimal spentAmount;
    }

    @Data
    public static class BudgetResponse {
        private Long id;
        private Long userId;
        private String name;
        private BudgetCategory category;
        private BigDecimal limitAmount;
        private BigDecimal spentAmount;
        private BigDecimal remainingAmount;
        private double percentageUsed;
        private LocalDate startDate;
        private LocalDate endDate;
        private BudgetStatus status;
    }
}
