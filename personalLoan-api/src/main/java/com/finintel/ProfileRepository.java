package com.finintel;
import org.springframework.data.mongodb.repository.MongoRepository;
public interface ProfileRepository extends MongoRepository<BankProfile, String> {}
