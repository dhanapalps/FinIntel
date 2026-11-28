package com.finintel;

import java.util.List;
import jakarta.validation.Validator;
import jakarta.validation.ConstraintViolationException;
import org.springframework.stereotype.Controller;
import org.springframework.graphql.data.method.annotation.*;

@Controller
public class LoanGraphQlController {
    private final BankService service;
    private final Validator validator;
    public LoanGraphQlController(BankService service, Validator validator) {
        this.service = service;
        this.validator = validator;
    }
    @QueryMapping public BankProfile dashboard() { return service.dashboard(); }
    @QueryMapping public List<LoanSummary> recentPersonalLoans() { return service.recentLoans(); }
    @MutationMapping
    public LoanApplication applyPersonalLoan(@Argument LoanRequest input) {
        var violations = validator.validate(input);
        if (!violations.isEmpty()) throw new ConstraintViolationException(violations);
        return service.apply(input);
    }
}
