package com.finintel;

import java.time.Instant;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class BankService {
    private final ProfileRepository profiles;
    private final LoanRepository loans;
    private final String profileId;
    public BankService(ProfileRepository profiles, LoanRepository loans,
            @Value("${finintel.dashboard.profile-id:primary}") String profileId) {
        this.profiles=profiles; this.loans=loans; this.profileId=profileId;
    }

    public BankProfile dashboard() {
        return profiles.findById(profileId).orElse(null);
    }

    public List<LoanSummary> recentLoans() {
        return loans.findTop10ByOrderByCreatedAtDescIdDesc().stream().map(LoanSummary::from).toList();
    }

    public LoanApplication apply(LoanRequest request) {
        if (request.termMonths() % 12 != 0) throw new IllegalArgumentException("Choose a term in 12-month increments.");
        return loans.save(new LoanApplication(null, request.applicantName().trim(), request.email().trim(),
            request.amount(), request.termMonths(), request.purpose(), "SUBMITTED", Instant.now()));
    }
}
