package com.finintel.autoloan;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auto-loans")
public class AutoLoanController {
    private final AutoLoanRepository repository;
    public AutoLoanController(AutoLoanRepository repository) { this.repository=repository; }

    @GetMapping
    public List<AutoLoanRecord> recent() { return repository.findTop20ByOrderByCreatedAtDesc(); }

    @GetMapping("/recent")
    public List<AutoLoanSummary> recentSummaries() {
        return repository.findTop10ByOrderByCreatedAtDescIdDesc().stream().map(AutoLoanSummary::from).toList();
    }

    @GetMapping("/{id}")
    public AutoLoanRecord get(@PathVariable("id") String id) {
        return repository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,"Application not found"));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AutoLoanRecord apply(@Valid @RequestBody AutoLoanRequest request) {
        if (request.termMonths()%12!=0) throw new IllegalArgumentException("Choose a term in 12-month increments.");
        BigDecimal amount=request.vehiclePrice().subtract(request.downPayment());
        if (amount.compareTo(new BigDecimal("1000"))<0)
            throw new IllegalArgumentException("The financed amount must be at least $1,000. Reduce the down payment.");
        return repository.save(new AutoLoanRecord(null,request.applicantName().trim(),request.email().trim(),
            request.vehicleMake().trim(),request.vehicleModel().trim(),request.vehicleCondition(),
            request.vehiclePrice(),request.downPayment(),amount,request.termMonths(),"SUBMITTED",Instant.now()));
    }
}
