package com.finintel.autoloan;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class AutoLoanControllerTest {
    AutoLoanRepository repository;
    MockMvc mvc;
    @BeforeEach void setup() {
        repository=mock(AutoLoanRepository.class);
        mvc=MockMvcBuilders.standaloneSetup(new AutoLoanController(new AutoLoanService(repository))).setControllerAdvice(new ApiExceptionHandler()).build();
    }
    @Test void computesFinancingOnServer() throws Exception {
        when(repository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
        mvc.perform(post("/api/auto-loans").contentType(MediaType.APPLICATION_JSON).content(body(30000,5000,60)))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.loanAmount").value(25000))
            .andExpect(jsonPath("$.status").value("SUBMITTED"));
        verify(repository).save(any());
    }
    @Test void rejectsDownPaymentAbovePrice() throws Exception {
        mvc.perform(post("/api/auto-loans").contentType(MediaType.APPLICATION_JSON).content(body(30000,30001,60)))
            .andExpect(status().isBadRequest());
        verifyNoInteractions(repository);
    }
    @Test void acceptsMinimumFinancedAmount() throws Exception {
        when(repository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
        mvc.perform(post("/api/auto-loans").contentType(MediaType.APPLICATION_JSON).content(body(30000,29000,12)))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.loanAmount").value(1000));
    }
    @Test void rejectsUnsupportedTerm() throws Exception {
        mvc.perform(post("/api/auto-loans").contentType(MediaType.APPLICATION_JSON).content(body(30000,5000,13)))
            .andExpect(status().isBadRequest());
        verifyNoInteractions(repository);
    }
    @Test void rejectsNegativeDownPayment() throws Exception {
        mvc.perform(post("/api/auto-loans").contentType(MediaType.APPLICATION_JSON).content(body(30000,-1,60)))
            .andExpect(status().isBadRequest());
        verifyNoInteractions(repository);
    }
    @Test void rejectsInvalidEmailAndCondition() throws Exception {
        String invalid=body(30000,5000,60).replace("demo@example.com","invalid").replace("New","Unknown");
        mvc.perform(post("/api/auto-loans").contentType(MediaType.APPLICATION_JSON).content(invalid)).andExpect(status().isBadRequest());
        verifyNoInteractions(repository);
    }
    @Test void returnsRecentApplications() throws Exception {
        when(repository.findTop20ByOrderByCreatedAtDesc()).thenReturn(List.of(record()));
        mvc.perform(get("/api/auto-loans")).andExpect(status().isOk()).andExpect(jsonPath("$[0].id").value("test-id"));
    }
    @Test void readsSavedApplication() throws Exception {
        when(repository.findById("test-id")).thenReturn(Optional.of(record()));
        mvc.perform(get("/api/auto-loans/test-id")).andExpect(status().isOk()).andExpect(jsonPath("$.loanAmount").value(25000));
    }
    @Test void missingApplicationReturns404() throws Exception {
        when(repository.findById("missing")).thenReturn(Optional.empty());
        mvc.perform(get("/api/auto-loans/missing")).andExpect(status().isNotFound());
    }
    @Test void databaseFailureReturns503() throws Exception {
        when(repository.findTop20ByOrderByCreatedAtDesc()).thenThrow(new org.springframework.dao.DataAccessResourceFailureException("offline"));
        mvc.perform(get("/api/auto-loans")).andExpect(status().isServiceUnavailable());
    }
    @Test void returnsWidgetSummariesWithoutEmail() throws Exception {
        when(repository.findTop10ByOrderByCreatedAtDescIdDesc()).thenReturn(List.of(record()));
        mvc.perform(get("/api/auto-loans/recent")).andExpect(status().isOk())
            .andExpect(jsonPath("$[0].vehicleMake").value("Toyota"))
            .andExpect(jsonPath("$[0].loanAmount").value(25000))
            .andExpect(jsonPath("$[0].email").doesNotExist());
        verify(repository).findTop10ByOrderByCreatedAtDescIdDesc();
    }
    @Test void returnsEmptyWidgetSummaries() throws Exception {
        when(repository.findTop10ByOrderByCreatedAtDescIdDesc()).thenReturn(List.of());
        mvc.perform(get("/api/auto-loans/recent")).andExpect(status().isOk()).andExpect(content().json("[]"));
    }
    @Test void widgetSummariesHandleDatabaseFailure() throws Exception {
        when(repository.findTop10ByOrderByCreatedAtDescIdDesc()).thenThrow(new org.springframework.dao.DataAccessResourceFailureException("offline"));
        mvc.perform(get("/api/auto-loans/recent")).andExpect(status().isServiceUnavailable());
    }
    private AutoLoanRecord record() {
        return new AutoLoanRecord("test-id","Portfolio Demo","demo@example.com","Toyota","Corolla","New",
            new BigDecimal("30000"),new BigDecimal("5000"),new BigDecimal("25000"),60,"SUBMITTED",Instant.now());
    }
    private String body(int price,int down,int months) {
        return "{\"applicantName\":\"Portfolio Demo\",\"email\":\"demo@example.com\",\"vehicleMake\":\"Toyota\",\"vehicleModel\":\"Corolla\",\"vehicleCondition\":\"New\",\"vehiclePrice\":"+price+",\"downPayment\":"+down+",\"termMonths\":"+months+"}";
    }
}
