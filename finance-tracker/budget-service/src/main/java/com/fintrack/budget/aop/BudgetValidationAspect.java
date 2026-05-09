package com.fintrack.budget.aop;

import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.*;
import org.springframework.stereotype.Component;

@Aspect
@Component
@Slf4j
public class BudgetValidationAspect {

    @Pointcut("execution(* com.fintrack.budget.service.BudgetService.*(..))")
    public void budgetServiceMethods() {}

    @Around("budgetServiceMethods()")
    public Object logAndTime(ProceedingJoinPoint joinPoint) throws Throwable {
        String method = joinPoint.getSignature().getName();
        log.info("[BUDGET] Executing: {}", method);
        long start = System.currentTimeMillis();
        try {
            Object result = joinPoint.proceed();
            log.info("[BUDGET] Completed: {} in {}ms", method, System.currentTimeMillis() - start);
            return result;
        } catch (Throwable ex) {
            log.error("[BUDGET] Failed: {} - {}", method, ex.getMessage());
            throw ex;
        }
    }

    @AfterReturning(
        pointcut = "execution(* com.fintrack.budget.service.BudgetService.createBudget(..))",
        returning = "result"
    )
    public void afterBudgetCreate(JoinPoint joinPoint, Object result) {
        log.info("[BUDGET] Budget created successfully: {}", result);
    }

    @Before("execution(* com.fintrack.budget.service.BudgetService.deleteBudget(..))")
    public void beforeDelete(JoinPoint joinPoint) {
        log.warn("[BUDGET] Attempting to delete budget with ID: {}", joinPoint.getArgs()[0]);
    }
}
