package com.finintel.autoloan;

import java.math.BigDecimal;
import jakarta.validation.constraints.*;

public record AutoLoanRequest(
    @NotBlank @Size(max=80) String applicantName,
    @NotBlank @Email @Size(max=120) String email,
    @NotBlank @Size(max=40) String vehicleMake,
    @NotBlank @Size(max=60) String vehicleModel,
    @NotBlank @Pattern(regexp="New|Used") String vehicleCondition,
    @NotNull @DecimalMin("1000") @DecimalMax("150000") @Digits(integer=6,fraction=2) BigDecimal vehiclePrice,
    @NotNull @DecimalMin("0") @DecimalMax("149000") @Digits(integer=6,fraction=2) BigDecimal downPayment,
    @Min(12) @Max(84) int termMonths) {}
