package com.finintel;

import java.util.Map;
import java.util.HashMap;
import java.util.List;
import java.math.BigDecimal;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.graphql.GraphQlTest;
import org.springframework.boot.autoconfigure.validation.ValidationAutoConfiguration;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.graphql.test.tester.GraphQlTester;
import org.springframework.dao.DataAccessResourceFailureException;
import static org.mockito.Mockito.*;
import static org.mockito.ArgumentMatchers.any;
import static org.junit.jupiter.api.Assertions.*;

@GraphQlTest(LoanGraphQlController.class)
@Import({BankService.class, GraphQlExceptionResolver.class, ValidationAutoConfiguration.class})
class LoanGraphQlControllerTest {
    @Autowired GraphQlTester graphql;
    @MockitoBean LoanRepository repository;
    @MockitoBean ProfileRepository profiles;
    private Map<String,Object> input() { return Map.of("applicantName","GraphQL Demo","email","graphql@example.com","amount",15000.25,"termMonths",36,"purpose","Education"); }
    private String mutation() {
        return "mutation Apply($input:PersonalLoanInput!) { applyPersonalLoan(input:$input) { id amount status createdAt } }";
    }
    @Test void savedLoansLoadWithoutAnAccountProfile() {
        when(profiles.findById("primary")).thenReturn(java.util.Optional.empty());
        when(repository.findTop10ByOrderByCreatedAtDescIdDesc()).thenReturn(List.of(new LoanApplication(
            "stored-loan", "Stored Applicant", "stored@example.com", new BigDecimal("19000"),
            36, "Home improvement", "SUBMITTED", Instant.parse("2026-11-28T12:00:00Z"))));
        graphql.document("{ dashboard { name balance } recentPersonalLoans { id } }").execute()
            .path("dashboard").valueIsNull()
            .path("recentPersonalLoans[0].id").entity(String.class).isEqualTo("stored-loan");
        verify(profiles, never()).save(any());
    }
    @Test void readsStoredProfileValues() {
        when(profiles.findById("primary")).thenReturn(java.util.Optional.of(new BankProfile("primary", "Stored Profile",
            new BigDecimal("321.45"), new BigDecimal("100"), new BigDecimal("20"), new BigDecimal("50"),
            null, "9876", new BigDecimal("500"))));
        graphql.document("{ dashboard { name balance savingsGoal accountLastFour transactions { merchant } } }").execute()
            .path("dashboard.name").entity(String.class).isEqualTo("Stored Profile")
            .path("dashboard.accountLastFour").entity(String.class).isEqualTo("9876")
            .path("dashboard.transactions").entityList(Object.class).hasSize(0);
        verify(profiles, never()).save(any());
    }
    @Test void readsSummaries() {
        when(repository.findTop10ByOrderByCreatedAtDescIdDesc()).thenReturn(List.of(
            new LoanApplication("saved","Demo","demo@example.com",new BigDecimal("12000.25"),36,"Education","SUBMITTED",Instant.parse("2026-11-28T12:00:00Z"))
        ));
        graphql.document("{ recentPersonalLoans { id amount createdAt } }").execute()
            .path("recentPersonalLoans[0].id").entity(String.class).isEqualTo("saved")
            .path("recentPersonalLoans[0].createdAt").entity(String.class).isEqualTo("2026-11-28T12:00:00Z");
    }
    @Test void savesApplicationWithDecimalAmount() {
        when(repository.save(any())).thenAnswer(call -> {
            LoanApplication record = call.getArgument(0);
            return new LoanApplication("new-id",record.applicantName(),record.email(),record.amount(),record.termMonths(),record.purpose(),record.status(),record.createdAt());
        });
        graphql.document(mutation()).variable("input",input()).execute()
            .path("applyPersonalLoan.id").entity(String.class).isEqualTo("new-id")
            .path("applyPersonalLoan.amount").entity(BigDecimal.class).isEqualTo(new BigDecimal("15000.25"));
        verify(repository).save(any());
    }
    @Test void rejectsInvalidEmailBeforeSaving() {
        var invalid = new HashMap<>(input()); invalid.put("email","invalid");
        graphql.document(mutation()).variable("input",invalid).execute().errors()
            .satisfy(errors -> assertTrue(errors.stream().anyMatch(e -> e.getMessage().contains("email"))));
        verifyNoInteractions(repository);
    }
    @Test void rejectsUnsupportedTermBeforeSaving() {
        var invalid = new HashMap<>(input()); invalid.put("termMonths",13);
        graphql.document(mutation()).variable("input",invalid).execute().errors()
            .satisfy(errors -> assertTrue(errors.stream().anyMatch(e -> e.getMessage().contains("12-month"))));
        verifyNoInteractions(repository);
    }
    @Test void rejectsInvalidAmountBeforeSaving() {
        var invalid = new HashMap<>(input()); invalid.put("amount",999);
        graphql.document(mutation()).variable("input",invalid).execute().errors()
            .satisfy(errors -> assertFalse(errors.isEmpty()));
        verifyNoInteractions(repository);
    }
    @Test void rejectsUnknownSchemaFields() {
        graphql.document("{ recentPersonalLoans { email } }").execute().errors()
            .satisfy(errors -> assertFalse(errors.isEmpty()));
        verifyNoInteractions(repository);
    }
    @Test void handlesDatabaseFailureWithoutLeakingDetails() {
        when(repository.findTop10ByOrderByCreatedAtDescIdDesc()).thenThrow(new DataAccessResourceFailureException("secret-db-host"));
        graphql.document("{ recentPersonalLoans { id } }").execute().errors()
            .satisfy(errors -> {
                assertEquals(1,errors.size());
                assertEquals("Database unavailable. Start MongoDB and try again.",errors.get(0).getMessage());
            });
    }
}
