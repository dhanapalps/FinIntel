package com.finintel;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Optional;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class BankControllerTest {
    ProfileRepository profiles;
    LoanRepository loans;
    MockMvc mvc;
    @BeforeEach void setup() {
        profiles=mock(ProfileRepository.class); loans=mock(LoanRepository.class);
        mvc=MockMvcBuilders.standaloneSetup(new BankController(new BankService(profiles,loans,"primary")))
            .setControllerAdvice(new ApiExceptionHandler()).build();
    }
    @Test void missingDashboardDoesNotCreateMockData() throws Exception {
        when(profiles.findById("primary")).thenReturn(Optional.empty());
        mvc.perform(get("/api/dashboard")).andExpect(status().isNoContent());
        verify(profiles, never()).save(any());
    }
    @Test void readsDashboardFromMongoRepository() throws Exception {
        when(profiles.findById("primary")).thenReturn(Optional.of(new BankProfile("primary", "Stored Profile",
            new BigDecimal("321.45"), new BigDecimal("100"), new BigDecimal("20"), new BigDecimal("50"),
            List.of(), "9876", new BigDecimal("500"))));
        mvc.perform(get("/api/dashboard")).andExpect(status().isOk())
            .andExpect(jsonPath("$.name").value("Stored Profile"))
            .andExpect(jsonPath("$.balance").value(321.45))
            .andExpect(jsonPath("$.accountLastFour").value("9876"));
        verify(profiles, never()).save(any());
    }
    @Test void savesValidApplication() throws Exception {
        when(loans.save(any())).thenReturn(new LoanApplication("test-id","Alex Demo","alex@example.com",
            new BigDecimal("15000"),36,"Education","SUBMITTED",Instant.now()));
        mvc.perform(post("/api/loans").contentType(MediaType.APPLICATION_JSON).content(validBody(15000,36)))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.id").value("test-id"));
        verify(loans).save(any());
    }
    @Test void rejectsAmountOutsideLimits() throws Exception {
        mvc.perform(post("/api/loans").contentType(MediaType.APPLICATION_JSON).content(validBody(999,36)))
            .andExpect(status().isBadRequest());
        verifyNoInteractions(loans);
    }
    @Test void rejectsUnsupportedTerm() throws Exception {
        mvc.perform(post("/api/loans").contentType(MediaType.APPLICATION_JSON).content(validBody(15000,13)))
            .andExpect(status().isBadRequest());
        verifyNoInteractions(loans);
    }
    @Test void returnsServiceUnavailableWhenDatabaseIsDown() throws Exception {
        when(profiles.findById("primary")).thenThrow(new org.springframework.dao.DataAccessResourceFailureException("offline"));
        mvc.perform(get("/api/dashboard")).andExpect(status().isServiceUnavailable())
            .andExpect(jsonPath("$.message").value("Database unavailable. Start MongoDB and try again."));
    }
    @Test void returnsRecentLoanSummariesWithoutEmail() throws Exception {
        when(loans.findTop10ByOrderByCreatedAtDescIdDesc()).thenReturn(List.of(new LoanApplication(
            "recent-id","Portfolio Demo","demo@example.com",new BigDecimal("15000"),36,"Education","SUBMITTED",Instant.now())));
        mvc.perform(get("/api/loans/recent")).andExpect(status().isOk())
            .andExpect(jsonPath("$[0].id").value("recent-id"))
            .andExpect(jsonPath("$[0].amount").value(15000))
            .andExpect(jsonPath("$[0].email").doesNotExist());
        verify(loans).findTop10ByOrderByCreatedAtDescIdDesc();
    }
    @Test void returnsEmptyRecentLoans() throws Exception {
        when(loans.findTop10ByOrderByCreatedAtDescIdDesc()).thenReturn(List.of());
        mvc.perform(get("/api/loans/recent")).andExpect(status().isOk()).andExpect(content().json("[]"));
    }
    @Test void recentLoansHandleDatabaseFailure() throws Exception {
        when(loans.findTop10ByOrderByCreatedAtDescIdDesc()).thenThrow(new org.springframework.dao.DataAccessResourceFailureException("offline"));
        mvc.perform(get("/api/loans/recent")).andExpect(status().isServiceUnavailable());
    }
    private String validBody(int amount,int months) {
        return "{\"applicantName\":\"Alex Demo\",\"email\":\"alex@example.com\",\"amount\":"+amount+
            ",\"termMonths\":"+months+",\"purpose\":\"Education\"}";
    }
}
