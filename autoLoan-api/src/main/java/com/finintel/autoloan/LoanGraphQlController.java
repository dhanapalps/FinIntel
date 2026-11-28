package com.finintel.autoloan;

import java.util.List;
import jakarta.validation.Validator;
import jakarta.validation.ConstraintViolationException;
import org.springframework.stereotype.Controller;
import org.springframework.graphql.data.method.annotation.*;

@Controller
public class LoanGraphQlController {
    private final AutoLoanService service;
    private final Validator validator;
    public LoanGraphQlController(AutoLoanService service, Validator validator) {
        this.service = service;
        this.validator = validator;
    }
    @QueryMapping public List<AutoLoanRecord> autoLoans() { return service.recent(); }
    @QueryMapping public AutoLoanRecord autoLoan(@Argument String id) { return service.get(id); }
    @QueryMapping public List<AutoLoanSummary> recentAutoLoans() { return service.recentSummaries(); }
    @MutationMapping
    public AutoLoanRecord applyAutoLoan(@Argument AutoLoanRequest input) {
        var violations = validator.validate(input);
        if (!violations.isEmpty()) throw new ConstraintViolationException(violations);
        return service.apply(input);
    }
}
