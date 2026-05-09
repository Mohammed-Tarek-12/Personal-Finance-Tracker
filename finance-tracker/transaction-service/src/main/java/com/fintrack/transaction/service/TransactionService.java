package com.fintrack.transaction.service;

import com.fintrack.transaction.dto.TransactionDtos.*;
import com.fintrack.transaction.model.Category;
import com.fintrack.transaction.model.Transaction;
import com.fintrack.transaction.model.TransactionType;
import com.fintrack.transaction.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TransactionService {

    private final TransactionRepository transactionRepository;

    @Transactional
    public TransactionResponse createTransaction(Long userId, CreateTransactionRequest request) {
        Transaction transaction = Transaction.builder()
                .userId(userId)
                .amount(request.getAmount())
                .type(request.getType())
                .category(request.getCategory())
                .description(request.getDescription())
                .transactionDate(request.getTransactionDate())
                .notes(request.getNotes())
                .build();

        return mapToResponse(transactionRepository.save(transaction));
    }

    public List<TransactionResponse> getUserTransactions(Long userId) {
        return transactionRepository.findByUserIdOrderByTransactionDateDesc(userId)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public List<TransactionResponse> getTransactionsByType(Long userId, TransactionType type) {
        return transactionRepository.findByUserIdAndTypeOrderByTransactionDateDesc(userId, type)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public TransactionResponse getTransactionById(Long id, Long userId, boolean isAdmin) {
        Transaction t = transactionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Transaction not found: " + id));
        if (!isAdmin && !t.getUserId().equals(userId)) {
            throw new RuntimeException("Access denied");
        }
        return mapToResponse(t);
    }

    @Transactional
    public TransactionResponse updateTransaction(Long id, Long userId, CreateTransactionRequest request) {
        Transaction t = transactionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Transaction not found: " + id));
        if (!t.getUserId().equals(userId)) {
            throw new RuntimeException("Access denied");
        }
        t.setAmount(request.getAmount());
        t.setType(request.getType());
        t.setCategory(request.getCategory());
        t.setDescription(request.getDescription());
        t.setTransactionDate(request.getTransactionDate());
        t.setNotes(request.getNotes());
        return mapToResponse(transactionRepository.save(t));
    }

    @Transactional
    public void deleteTransaction(Long id, Long userId, boolean isAdmin) {
        Transaction t = transactionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Transaction not found: " + id));
        if (!isAdmin && !t.getUserId().equals(userId)) {
            throw new RuntimeException("Access denied");
        }
        transactionRepository.delete(t);
    }

    public SummaryResponse getSummary(Long userId) {
        BigDecimal income = transactionRepository.sumByUserIdAndType(userId, TransactionType.INCOME);
        BigDecimal expense = transactionRepository.sumByUserIdAndType(userId, TransactionType.EXPENSE);

        List<Object[]> catExpenses = transactionRepository.findExpensesByCategory(userId);
        Map<String, BigDecimal> expMap = new HashMap<>();
        for (Object[] row : catExpenses) {
            expMap.put(((Category) row[0]).name(), (BigDecimal) row[1]);
        }

        SummaryResponse summary = new SummaryResponse();
        summary.setTotalIncome(income);
        summary.setTotalExpenses(expense);
        summary.setNetBalance(income.subtract(expense));
        summary.setExpensesByCategory(expMap);
        summary.setTransactionCount(transactionRepository.findByUserIdOrderByTransactionDateDesc(userId).size());
        return summary;
    }

    public List<TransactionResponse> getAllTransactions() {
        return transactionRepository.findAllByOrderByTransactionDateDesc()
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    private TransactionResponse mapToResponse(Transaction t) {
        TransactionResponse r = new TransactionResponse();
        r.setId(t.getId());
        r.setUserId(t.getUserId());
        r.setAmount(t.getAmount());
        r.setType(t.getType());
        r.setCategory(t.getCategory());
        r.setDescription(t.getDescription());
        r.setTransactionDate(t.getTransactionDate());
        r.setNotes(t.getNotes());
        return r;
    }
}
