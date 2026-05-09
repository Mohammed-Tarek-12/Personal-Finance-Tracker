package com.fintrack.user.aop;

import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.*;
import org.springframework.stereotype.Component;

@Aspect
@Component
@Slf4j
public class UserAuditAspect {

    @Pointcut("execution(* com.fintrack.user.service.UserProfileService.*(..))")
    public void userServiceMethods() {}

    @Around("userServiceMethods()")
    public Object auditAndTime(ProceedingJoinPoint joinPoint) throws Throwable {
        String method = joinPoint.getSignature().getName();
        log.info("[USER-AUDIT] Operation: {}", method);
        long start = System.currentTimeMillis();
        try {
            Object result = joinPoint.proceed();
            log.info("[USER-AUDIT] {} completed in {}ms", method, System.currentTimeMillis() - start);
            return result;
        } catch (Throwable ex) {
            log.error("[USER-AUDIT] {} failed: {}", method, ex.getMessage());
            throw ex;
        }
    }

    @AfterReturning(
        pointcut = "execution(* com.fintrack.user.service.UserProfileService.createProfile(..))",
        returning = "result"
    )
    public void afterProfileCreated(JoinPoint joinPoint, Object result) {
        log.info("[USER-AUDIT] New user profile created for userId: {}", joinPoint.getArgs()[0]);
    }

    @Before("execution(* com.fintrack.user.service.UserProfileService.deleteProfile(..))")
    public void beforeDelete(JoinPoint joinPoint) {
        log.warn("[USER-AUDIT] Deleting profile for userId: {}", joinPoint.getArgs()[0]);
    }
}
