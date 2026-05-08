package com.voting.app.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.voting.app.dto.VoteRequest;
import com.voting.app.entity.Poll;
import com.voting.app.entity.Vote;
import com.voting.app.repository.PollRepository;
import com.voting.app.repository.VoteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
@RequiredArgsConstructor
public class VoteService {

    private final VoteRepository voteRepository;
    private final PollRepository pollRepository;
    private final ObjectMapper objectMapper;

    public Map<String, Object> castVote(VoteRequest request, Long userId) {
        if (voteRepository.existsByPollIdAndUserId(request.getPollId(), userId)) {
            throw new RuntimeException("您已经投过票了");
        }

        Poll poll = pollRepository.findById(request.getPollId())
                .orElseThrow(() -> new RuntimeException("投票不存在"));

        if (!poll.getIsActive()) {
            throw new RuntimeException("该投票已结束");
        }

        List<String> options;
        try {
            options = objectMapper.readValue(poll.getOptions(), new TypeReference<List<String>>() {});
        } catch (JsonProcessingException e) {
            throw new RuntimeException("投票选项解析失败");
        }

        if (request.getOptionIndex() < 0 || request.getOptionIndex() >= options.size()) {
            throw new RuntimeException("无效的选项");
        }

        Vote vote = new Vote();
        vote.setPollId(request.getPollId());
        vote.setUserId(userId);
        vote.setOptionIndex(request.getOptionIndex());
        voteRepository.save(vote);

        return Map.of("message", "投票成功");
    }

    public Map<String, Object> getResults(Long pollId) {
        Poll poll = pollRepository.findById(pollId)
                .orElseThrow(() -> new RuntimeException("投票不存在"));

        List<String> options;
        try {
            options = objectMapper.readValue(poll.getOptions(), new TypeReference<List<String>>() {});
        } catch (JsonProcessingException e) {
            throw new RuntimeException("投票选项解析失败");
        }

        List<Vote> votes = voteRepository.findByPollId(pollId);

        Map<String, Object> pollMap = new HashMap<>();
        pollMap.put("id", poll.getId());
        pollMap.put("title", poll.getTitle());
        pollMap.put("description", poll.getDescription());
        pollMap.put("options", options);
        pollMap.put("creator_id", poll.getCreatorId());
        pollMap.put("is_active", poll.getIsActive() ? 1 : 0);
        pollMap.put("created_at", poll.getCreatedAt() != null ? poll.getCreatedAt().toString() : null);

        List<Map<String, Object>> results = new ArrayList<>();
        int[] counts = new int[options.size()];
        for (Vote vote : votes) {
            if (vote.getOptionIndex() >= 0 && vote.getOptionIndex() < counts.length) {
                counts[vote.getOptionIndex()]++;
            }
        }
        for (int i = 0; i < options.size(); i++) {
            Map<String, Object> result = new HashMap<>();
            result.put("option", options.get(i));
            result.put("votes", counts[i]);
            results.add(result);
        }

        return Map.of("poll", pollMap, "results", results, "totalVotes", votes.size());
    }

    public Map<String, Object> checkVoted(Long pollId, Long userId) {
        boolean voted = voteRepository.existsByPollIdAndUserId(pollId, userId);
        Optional<Vote> voteOpt = voteRepository.findByPollIdAndUserId(pollId, userId);

        Map<String, Object> response = new HashMap<>();
        response.put("voted", voted);
        voteOpt.ifPresent(vote -> response.put("optionIndex", vote.getOptionIndex()));
        return response;
    }
}