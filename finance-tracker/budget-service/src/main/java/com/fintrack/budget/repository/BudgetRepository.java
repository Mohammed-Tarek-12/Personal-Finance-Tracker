package com.fintrack.budget.repository;

import com.fintrack.budget.model.Budget;
import com.fintrack.budget.model.BudgetStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BudgetRepository extends JpaRepository<Budget, Long> {
    List<Budget> findByUserId(Long userId);
    List<Budget> findByUserIdAndStatus(Long userId, BudgetStatus status);
    List<Budget> findAllByOrderByCreatedAtDesc();
}
