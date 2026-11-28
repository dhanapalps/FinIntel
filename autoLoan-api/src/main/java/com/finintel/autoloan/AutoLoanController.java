package com.finintel.autoloan;

import java.util.List;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auto-loans")
public class AutoLoanController {
    private final AutoLoanService service;
    public AutoLoanController(AutoLoanService service) { this.service = service; }
    @GetMapping public List<AutoLoanRecord> recent() { return service.recent(); }
    @GetMapping("/recent") public List<AutoLoanSummary> recentSummaries() { return service.recentSummaries(); }
    @GetMapping("/{id}") public AutoLoanRecord get(@PathVariable("id") String id) { return service.get(id); }
    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    public AutoLoanRecord apply(@Valid @RequestBody AutoLoanRequest request) { return service.apply(request); }
}
