package com.fintrack.budget.service;

import com.fintrack.budget.dto.BudgetDtos.*;
import com.fintrack.budget.model.Budget;
import com.fintrack.budget.model.BudgetStatus;
import com.fintrack.budget.repository.BudgetRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BudgetService {

    private final BudgetRepository budgetRepository;

    @Transactional
    public BudgetResponse createBudget(Long userId, CreateBudgetRequest request) {
        Budget budget = Budget.builder()
                .userId(userId)
                .name(request.getName())
                .category(request.getCategory())
                .limitAmount(request.getLimitAmount())
                .spentAmount(BigDecimal.ZERO)
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .status(BudgetStatus.ACTIVE)
                .build();
        return mapToResponse(budgetRepository.save(budget));
    }

    public List<BudgetResponse> getUserBudgets(Long userId) {
        return budgetRepository.findByUserId(userId)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public List<BudgetResponse> getActiveBudgets(Long userId) {
        return budgetRepository.findByUserIdAndStatus(userId, BudgetStatus.ACTIVE)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public BudgetResponse getBudgetById(Long id, Long userId, boolean isAdmin) {
        Budget b = budgetRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Budget not found: " + id));
        if (!isAdmin && !b.getUserId().equals(userId)) {
            throw new RuntimeException("Access denied");
        }
        return mapToResponse(b);
    }

    @Transactional
    public BudgetResponse updateSpent(Long id, Long userId, UpdateSpentRequest request) {
        Budget b = budgetRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Budget not found: " + id));
        if (!b.getUserId().equals(userId)) {
            throw new RuntimeException("Access denied");
        }
        b.setSpentAmount(request.getSpentAmount());
        if (b.getSpentAmount().compareTo(b.getLimitAmount()) >= 0) {
            b.setStatus(BudgetStatus.EXCEEDED);
        } else {
            b.setStatus(BudgetStatus.ACTIVE);
        }
        return mapToResponse(budgetRepository.save(b));
    }

    @Transactional
    public void deleteBudget(Long id, Long userId, boolean isAdmin) {
        Budget b = budgetRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Budget not found: " + id));
        if (!isAdmin && !b.getUserId().equals(userId)) {
            throw new RuntimeException("Access denied");
        }
        budgetRepository.delete(b);
    }

    public List<BudgetResponse> getAllBudgets() {
        return budgetRepository.findAllByOrderByCreatedAtDesc()
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    private BudgetResponse mapToResponse(Budget b) {
        BudgetResponse r = new BudgetResponse();
        r.setId(b.getId());
        r.setUserId(b.getUserId());
        r.setName(b.getName());
        r.setCategory(b.getCategory());
        r.setLimitAmount(b.getLimitAmount());
        r.setSpentAmount(b.getSpentAmount());
        r.setRemainingAmount(b.getLimitAmount().subtract(b.getSpentAmount()));
        if (b.getLimitAmount().compareTo(BigDecimal.ZERO) > 0) {
            r.setPercentageUsed(b.getSpentAmount()
                    .divide(b.getLimitAmount(), 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100))
                    .doubleValue());
        }
        r.setStartDate(b.getStartDate());
        r.setEndDate(b.getEndDate());
        r.setStatus(b.getStatus());
        return r;
    }
}
