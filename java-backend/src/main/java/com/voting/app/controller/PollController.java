package com.voting.app.controller;

import com.voting.app.dto.CreatePollRequest;
import com.voting.app.service.PollService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/polls")
@RequiredArgsConstructor
public class PollController {

    private final PollService pollService;

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAllPolls() {
        return ResponseEntity.ok(pollService.getAllPolls());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getPollById(@PathVariable Long id) {
        return ResponseEntity.ok(pollService.getPollById(id));
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> createPoll(
            @RequestBody CreatePollRequest request,
            Authentication authentication) {
        Long userId = (Long) authentication.getPrincipal();
        String username = authentication.getName();
        return ResponseEntity.ok(pollService.createPoll(request, userId, username));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> updatePoll(
            @PathVariable Long id,
            @RequestBody CreatePollRequest request) {
        return ResponseEntity.ok(pollService.updatePoll(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deletePoll(@PathVariable Long id) {
        return ResponseEntity.ok(pollService.deletePoll(id));
    }
}