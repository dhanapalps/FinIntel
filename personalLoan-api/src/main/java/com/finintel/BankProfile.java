package com.finintel;

import java.math.BigDecimal;
import java.util.List;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("profiles")
public record BankProfile(@Id String id, String name, BigDecimal balance, BigDecimal income,
        BigDecimal spending, BigDecimal savings, List<Transaction> transactions,
        String accountLastFour, BigDecimal savingsGoal) {
    public BankProfile {
        transactions = transactions == null ? List.of() : List.copyOf(transactions);
    }
    public record Transaction(String merchant, String category, String date, BigDecimal amount) {}
}
