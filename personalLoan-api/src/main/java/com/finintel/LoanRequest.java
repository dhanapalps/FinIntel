package com.finintel;

import java.math.BigDecimal;
import jakarta.validation.constraints.*;

public record LoanRequest(
    @NotBlank @Size(max=80) String applicantName,
    @NotBlank @Email @Size(max=120) String email,
    @NotNull @DecimalMin("1000") @DecimalMax("50000") @Digits(integer=5, fraction=2) BigDecimal amount,
    @Min(12) @Max(60) int termMonths,
    @NotBlank @Pattern(regexp="Home improvement|Education|Travel|Other") String purpose) {}
