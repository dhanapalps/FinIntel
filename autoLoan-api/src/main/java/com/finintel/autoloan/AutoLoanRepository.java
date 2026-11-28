package com.finintel.autoloan;

import java.util.List;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface AutoLoanRepository extends MongoRepository<AutoLoanRecord,String> {
    List<AutoLoanRecord> findTop20ByOrderByCreatedAtDesc();
    List<AutoLoanRecord> findTop10ByOrderByCreatedAtDescIdDesc();
}
