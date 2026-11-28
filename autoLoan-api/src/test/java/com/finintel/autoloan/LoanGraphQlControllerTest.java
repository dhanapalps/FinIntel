package com.finintel.autoloan;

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
@Import({AutoLoanService.class, GraphQlExceptionResolver.class, ValidationAutoConfiguration.class})
class LoanGraphQlControllerTest {
    @Autowired GraphQlTester graphql;
    @MockitoBean AutoLoanRepository repository;

    private Map<String,Object> input() { return Map.of("applicantName","GraphQL Demo","email","graphql@example.com","vehicleMake","Toyota","vehicleModel","Corolla","vehicleCondition","New","vehiclePrice",30000.25,"downPayment",5000,"termMonths",60); }
    private String mutation() {
        return "mutation Apply($input:AutoLoanInput!) { applyAutoLoan(input:$input) { id loanAmount status createdAt } }";
    }
    @Test void readsSummaries() {
        when(repository.findTop10ByOrderByCreatedAtDescIdDesc()).thenReturn(List.of(
            new AutoLoanRecord("saved","Demo","demo@example.com","Toyota","Corolla","New",new BigDecimal("30000.25"),new BigDecimal("5000"),new BigDecimal("25000.25"),60,"SUBMITTED",Instant.parse("2026-11-28T12:00:00Z"))
        ));
        graphql.document("{ recentAutoLoans { id loanAmount createdAt } }").execute()
            .path("recentAutoLoans[0].id").entity(String.class).isEqualTo("saved")
            .path("recentAutoLoans[0].createdAt").entity(String.class).isEqualTo("2026-11-28T12:00:00Z");
    }
    @Test void savesApplicationWithDecimalAmount() {
        when(repository.save(any())).thenAnswer(call -> {
            AutoLoanRecord record = call.getArgument(0);
            return new AutoLoanRecord("new-id",record.applicantName(),record.email(),record.vehicleMake(),record.vehicleModel(),record.vehicleCondition(),record.vehiclePrice(),record.downPayment(),record.loanAmount(),record.termMonths(),record.status(),record.createdAt());
        });
        graphql.document(mutation()).variable("input",input()).execute()
            .path("applyAutoLoan.id").entity(String.class).isEqualTo("new-id")
            .path("applyAutoLoan.loanAmount").entity(BigDecimal.class).isEqualTo(new BigDecimal("25000.25"));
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
        var invalid = new HashMap<>(input()); invalid.put("downPayment",30000);
        graphql.document(mutation()).variable("input",invalid).execute().errors()
            .satisfy(errors -> assertFalse(errors.isEmpty()));
        verifyNoInteractions(repository);
    }
    @Test void rejectsUnknownSchemaFields() {
        graphql.document("{ recentAutoLoans { email } }").execute().errors()
            .satisfy(errors -> assertFalse(errors.isEmpty()));
        verifyNoInteractions(repository);
    }
    @Test void handlesDatabaseFailureWithoutLeakingDetails() {
        when(repository.findTop10ByOrderByCreatedAtDescIdDesc()).thenThrow(new DataAccessResourceFailureException("secret-db-host"));
        graphql.document("{ recentAutoLoans { id } }").execute().errors()
            .satisfy(errors -> {
                assertEquals(1,errors.size());
                assertEquals("Database unavailable. Start MongoDB and try again.",errors.get(0).getMessage());
            });
    }
}
