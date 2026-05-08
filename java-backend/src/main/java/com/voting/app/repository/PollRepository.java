package com.voting.app.repository;

import com.voting.app.entity.Poll;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PollRepository extends JpaRepository<Poll, Long> {
    List<Poll> findByIsActiveTrue();
    List<Poll> findByCreatorId(Long creatorId);
}