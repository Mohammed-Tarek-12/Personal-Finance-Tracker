package com.fintrack.transaction.controller;

import com.fintrack.transaction.dto.TransactionDtos.*;
import com.fintrack.transaction.model.TransactionType;
import com.fintrack.transaction.service.TransactionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;

    @PostMapping
    public ResponseEntity<TransactionResponse> create(
            @RequestHeader("X-User-Id") String userId,
            @Valid @RequestBody CreateTransactionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(transactionService.createTransaction(Long.parseLong(userId), request));
    }

    @GetMapping
    public ResponseEntity<List<TransactionResponse>> getMyTransactions(
            @RequestHeader("X-User-Id") String userId,
            @RequestHeader("X-User-Role") String role,
            @RequestParam(required = false) TransactionType type) {

        if ("ADMIN".equals(role)) {
            return ResponseEntity.ok(transactionService.getAllTransactions());
        }
        if (type != null) {
            return ResponseEntity.ok(transactionService.getTransactionsByType(Long.parseLong(userId), type));
        }
        return ResponseEntity.ok(transactionService.getUserTransactions(Long.parseLong(userId)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<TransactionResponse> getById(
            @PathVariable Long id,
            @RequestHeader("X-User-Id") String userId,
            @RequestHeader("X-User-Role") String role) {
        boolean isAdmin = "ADMIN".equals(role);
        return ResponseEntity.ok(transactionService.getTransactionById(id, Long.parseLong(userId), isAdmin));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TransactionResponse> update(
            @PathVariable Long id,
            @RequestHeader("X-User-Id") String userId,
            @Valid @RequestBody CreateTransactionRequest request) {
        return ResponseEntity.ok(transactionService.updateTransaction(id, Long.parseLong(userId), request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable Long id,
            @RequestHeader("X-User-Id") String userId,
            @RequestHeader("X-User-Role") String role) {
        boolean isAdmin = "ADMIN".equals(role);
        transactionService.deleteTransaction(id, Long.parseLong(userId), isAdmin);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/summary")
    public ResponseEntity<SummaryResponse> getSummary(
            @RequestHeader("X-User-Id") String userId) {
        return ResponseEntity.ok(transactionService.getSummary(Long.parseLong(userId)));
    }
}
