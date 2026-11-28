package com.finintel;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class BankController {
    private final ProfileRepository profiles;
    private final LoanRepository loans;
    public BankController(ProfileRepository profiles, LoanRepository loans) { this.profiles=profiles; this.loans=loans; }

    @GetMapping("/dashboard")
    public BankProfile dashboard() {
        return profiles.findById("demo").orElseGet(() -> profiles.save(new BankProfile("demo", "Alex Morgan",
            new BigDecimal("24580.50"), new BigDecimal("6500"), new BigDecimal("2140.25"), new BigDecimal("12400"),
            List.of(new BankProfile.Transaction("Acme Studio", "Salary", "2026-11-24", new BigDecimal("6500")),
                new BankProfile.Transaction("Whole Foods", "Groceries", "2026-11-24", new BigDecimal("-86.40")),
                new BankProfile.Transaction("Spotify", "Subscription", "2026-11-23", new BigDecimal("-10.99")),
                new BankProfile.Transaction("Blue Bottle", "Food & drink", "2026-11-23", new BigDecimal("-12.50"))))));
    }

    @GetMapping("/loans/recent")
    public List<LoanSummary> recentLoans() {
        return loans.findTop10ByOrderByCreatedAtDescIdDesc().stream().map(LoanSummary::from).toList();
    }

    @PostMapping("/loans")
    @ResponseStatus(HttpStatus.CREATED)
    public LoanApplication apply(@Valid @RequestBody LoanRequest request) {
        if (request.termMonths() % 12 != 0) throw new IllegalArgumentException("Choose a term in 12-month increments.");
        return loans.save(new LoanApplication(null, request.applicantName().trim(), request.email().trim(),
            request.amount(), request.termMonths(), request.purpose(), "SUBMITTED", Instant.now()));
    }
}
