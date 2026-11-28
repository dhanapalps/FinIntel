package com.finintel.autoloan;

import java.math.BigDecimal;
import java.time.Instant;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("auto_loan_applications")
public record AutoLoanRecord(@Id String id, String applicantName, String email, String vehicleMake,
        String vehicleModel, String vehicleCondition, BigDecimal vehiclePrice, BigDecimal downPayment,
        BigDecimal loanAmount, int termMonths, String status, Instant createdAt) {}
