package com.voting.app.controller;

import com.voting.app.dto.VoteRequest;
import com.voting.app.service.VoteService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/votes")
@RequiredArgsConstructor
public class VoteController {

    private final VoteService voteService;

    @PostMapping
    public ResponseEntity<Map<String, Object>> castVote(
            @RequestBody VoteRequest request,
            Authentication authentication) {
        Long userId = (Long) authentication.getPrincipal();
        return ResponseEntity.ok(voteService.castVote(request, userId));
    }

    @GetMapping("/check/{pollId}")
    public ResponseEntity<Map<String, Object>> checkVoted(
            @PathVariable Long pollId,
            Authentication authentication) {
        Long userId = (Long) authentication.getPrincipal();
        return ResponseEntity.ok(voteService.checkVoted(pollId, userId));
    }

    @GetMapping("/results/{pollId}")
    public ResponseEntity<Map<String, Object>> getResults(@PathVariable Long pollId) {
        return ResponseEntity.ok(voteService.getResults(pollId));
    }
}