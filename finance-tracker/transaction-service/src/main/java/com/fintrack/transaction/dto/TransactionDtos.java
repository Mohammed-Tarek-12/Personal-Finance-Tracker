package com.fintrack.transaction.dto;

import com.fintrack.transaction.model.Category;
import com.fintrack.transaction.model.TransactionType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Map;

public class TransactionDtos {

    @Data
    public static class CreateTransactionRequest {
        @NotNull
        @DecimalMin("0.01")
        private BigDecimal amount;

        @NotNull
        private TransactionType type;

        @NotNull
        private Category category;

        @NotNull
        private String description;

        @NotNull
        private LocalDate transactionDate;

        private String notes;
    }

    @Data
    public static class TransactionResponse {
        private Long id;
        private Long userId;
        private BigDecimal amount;
        private TransactionType type;
        private Category category;
        private String description;
        private LocalDate transactionDate;
        private String notes;
    }

    @Data
    public static class SummaryResponse {
        private BigDecimal totalIncome;
        private BigDecimal totalExpenses;
        private BigDecimal netBalance;
        private Map<String, BigDecimal> expensesByCategory;
        private int transactionCount;
    }
}
