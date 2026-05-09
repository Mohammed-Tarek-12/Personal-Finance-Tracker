package com.fintrack.transaction.aop;

import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.*;
import org.springframework.stereotype.Component;

@Aspect
@Component
@Slf4j
public class TransactionAuditAspect {

    @Pointcut("execution(* com.fintrack.transaction.service.TransactionService.*(..))")
    public void transactionServiceMethods() {}

    @Around("transactionServiceMethods()")
    public Object auditTransaction(ProceedingJoinPoint joinPoint) throws Throwable {
        String methodName = joinPoint.getSignature().getName();
        log.info("[AUDIT] Transaction operation started: {}", methodName);

        long startTime = System.currentTimeMillis();
        try {
            Object result = joinPoint.proceed();
            long duration = System.currentTimeMillis() - startTime;
            log.info("[AUDIT] Transaction operation completed: {} in {}ms", methodName, duration);
            return result;
        } catch (Throwable ex) {
            log.error("[AUDIT] Transaction operation failed: {} - Error: {}", methodName, ex.getMessage());
            throw ex;
        }
    }

    @AfterReturning(pointcut = "execution(* com.fintrack.transaction.service.TransactionService.createTransaction(..))",
                    returning = "result")
    public void logTransactionCreated(JoinPoint joinPoint, Object result) {
        log.info("[AUDIT] New transaction created by service");
    }

    @AfterReturning(pointcut = "execution(* com.fintrack.transaction.service.TransactionService.deleteTransaction(..))")
    public void logTransactionDeleted(JoinPoint joinPoint) {
        Object[] args = joinPoint.getArgs();
        log.info("[AUDIT] Transaction deleted - ID: {}", args[0]);
    }
}
