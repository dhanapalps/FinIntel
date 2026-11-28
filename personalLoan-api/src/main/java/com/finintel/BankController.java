package com.finintel;

import java.util.List;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class BankController {
    private final BankService service;
    public BankController(BankService service) { this.service = service; }
    @GetMapping("/dashboard") public ResponseEntity<BankProfile> dashboard() {
        BankProfile profile = service.dashboard();
        return profile == null ? ResponseEntity.noContent().build() : ResponseEntity.ok(profile);
    }
    @GetMapping("/loans/recent") public List<LoanSummary> recentLoans() { return service.recentLoans(); }
    @PostMapping("/loans") @ResponseStatus(HttpStatus.CREATED)
    public LoanApplication apply(@Valid @RequestBody LoanRequest request) { return service.apply(request); }
}
