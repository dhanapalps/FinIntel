package com.finintel;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
public interface LoanRepository extends MongoRepository<LoanApplication, String> {
    List<LoanApplication> findTop10ByOrderByCreatedAtDescIdDesc();
}
