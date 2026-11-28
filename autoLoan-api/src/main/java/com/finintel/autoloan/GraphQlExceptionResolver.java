package com.finintel.autoloan;

import graphql.GraphQLError;
import graphql.GraphqlErrorBuilder;
import graphql.schema.DataFetchingEnvironment;
import jakarta.validation.ConstraintViolationException;
import org.springframework.dao.DataAccessException;
import org.springframework.graphql.execution.DataFetcherExceptionResolverAdapter;
import org.springframework.graphql.execution.ErrorType;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

@Component
public class GraphQlExceptionResolver extends DataFetcherExceptionResolverAdapter {
    @Override
    protected GraphQLError resolveToSingleError(Throwable ex, DataFetchingEnvironment env) {
        String message;
        ErrorType type;
        if (ex instanceof ConstraintViolationException validation) {
            message = validation.getConstraintViolations().stream()
                .map(v -> v.getPropertyPath() + ": " + v.getMessage()).sorted()
                .collect(java.util.stream.Collectors.joining("; "));
            type = ErrorType.BAD_REQUEST;
        } else if (ex instanceof IllegalArgumentException) {
            message = ex.getMessage();
            type = ErrorType.BAD_REQUEST;
        } else if (ex instanceof DataAccessException) {
            message = "Database unavailable. Start MongoDB and try again.";
            type = ErrorType.INTERNAL_ERROR;
        } else if (ex instanceof ResponseStatusException status && status.getStatusCode().value() == 404) {
            message = "Application not found";
            type = ErrorType.NOT_FOUND;
        } else {
            return null;
        }
        return GraphqlErrorBuilder.newError(env).message(message).errorType(type).build();
    }
}
