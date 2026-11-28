package com.finintel.autoloan;

import java.math.BigDecimal;
import java.time.Instant;

public record AutoLoanSummary(String id, String applicantName, String vehicleMake, String vehicleModel,
        BigDecimal loanAmount, int termMonths, String status, Instant createdAt) {
    static AutoLoanSummary from(AutoLoanRecord loan) {
        return new AutoLoanSummary(loan.id(),loan.applicantName(),loan.vehicleMake(),loan.vehicleModel(),
            loan.loanAmount(),loan.termMonths(),loan.status(),loan.createdAt());
    }
}
