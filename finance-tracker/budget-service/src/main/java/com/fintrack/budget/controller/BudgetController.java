package com.fintrack.budget.controller;

import com.fintrack.budget.dto.BudgetDtos.*;
import com.fintrack.budget.service.BudgetService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/budgets")
@RequiredArgsConstructor
public class BudgetController {

    private final BudgetService budgetService;

    @PostMapping
    public ResponseEntity<BudgetResponse> create(
            @RequestHeader("X-User-Id") String userId,
            @Valid @RequestBody CreateBudgetRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(budgetService.createBudget(Long.parseLong(userId), request));
    }

    @GetMapping
    public ResponseEntity<List<BudgetResponse>> getAll(
            @RequestHeader("X-User-Id") String userId,
            @RequestHeader("X-User-Role") String role,
            @RequestParam(required = false, defaultValue = "false") boolean activeOnly) {

        if ("ADMIN".equals(role)) {
            return ResponseEntity.ok(budgetService.getAllBudgets());
        }
        if (activeOnly) {
            return ResponseEntity.ok(budgetService.getActiveBudgets(Long.parseLong(userId)));
        }
        return ResponseEntity.ok(budgetService.getUserBudgets(Long.parseLong(userId)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BudgetResponse> getById(
            @PathVariable Long id,
            @RequestHeader("X-User-Id") String userId,
            @RequestHeader("X-User-Role") String role) {
        return ResponseEntity.ok(budgetService.getBudgetById(id, Long.parseLong(userId), "ADMIN".equals(role)));
    }

    @PatchMapping("/{id}/spent")
    public ResponseEntity<BudgetResponse> updateSpent(
            @PathVariable Long id,
            @RequestHeader("X-User-Id") String userId,
            @Valid @RequestBody UpdateSpentRequest request) {
        return ResponseEntity.ok(budgetService.updateSpent(id, Long.parseLong(userId), request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable Long id,
            @RequestHeader("X-User-Id") String userId,
            @RequestHeader("X-User-Role") String role) {
        budgetService.deleteBudget(id, Long.parseLong(userId), "ADMIN".equals(role));
        return ResponseEntity.noContent().build();
    }
}
