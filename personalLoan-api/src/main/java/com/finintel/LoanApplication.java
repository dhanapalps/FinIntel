package com.finintel;

import java.math.BigDecimal;
import java.time.Instant;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("loan_applications")
public record LoanApplication(@Id String id, String applicantName, String email, BigDecimal amount,
        int termMonths, String purpose, String status, Instant createdAt) {}
