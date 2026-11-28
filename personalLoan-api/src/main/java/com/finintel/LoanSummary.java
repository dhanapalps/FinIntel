package com.finintel;

import java.math.BigDecimal;
import java.time.Instant;

public record LoanSummary(String id, String applicantName, BigDecimal amount, int termMonths,
        String purpose, String status, Instant createdAt) {
    static LoanSummary from(LoanApplication loan) {
        return new LoanSummary(loan.id(),loan.applicantName(),loan.amount(),loan.termMonths(),
            loan.purpose(),loan.status(),loan.createdAt());
    }
}
