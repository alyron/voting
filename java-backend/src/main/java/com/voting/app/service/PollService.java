package com.voting.app.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.voting.app.dto.CreatePollRequest;
import com.voting.app.entity.Poll;
import com.voting.app.repository.PollRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class PollService {

    private final PollRepository pollRepository;
    private final ObjectMapper objectMapper;

    public List<Map<String, Object>> getAllPolls() {
        return pollRepository.findAll().stream()
                .map(this::pollToMap)
                .toList();
    }

    public Map<String, Object> getPollById(Long id) {
        Poll poll = pollRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("投票不存在"));
        return pollToMap(poll);
    }

    public Map<String, Object> createPoll(CreatePollRequest request, Long userId, String username) {
        try {
            Poll poll = new Poll();
            poll.setTitle(request.getTitle());
            poll.setDescription(request.getDescription());
            poll.setOptions(objectMapper.writeValueAsString(request.getOptions()));
            poll.setCreatorId(userId);
            poll.setCreatorName(username);
            poll.setIsActive(true);
            poll = pollRepository.save(poll);

            return Map.of("message", "投票创建成功", "pollId", poll.getId());
        } catch (JsonProcessingException e) {
            throw new RuntimeException("创建投票失败");
        }
    }

    public Map<String, Object> updatePoll(Long id, CreatePollRequest request) {
        Poll poll = pollRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("投票不存在"));

        try {
            poll.setTitle(request.getTitle());
            poll.setDescription(request.getDescription());
            poll.setOptions(objectMapper.writeValueAsString(request.getOptions()));
            pollRepository.save(poll);

            return Map.of("message", "投票更新成功");
        } catch (JsonProcessingException e) {
            throw new RuntimeException("更新投票失败");
        }
    }

    public Map<String, Object> deletePoll(Long id) {
        if (!pollRepository.existsById(id)) {
            throw new RuntimeException("投票不存在");
        }
        pollRepository.deleteById(id);
        return Map.of("message", "投票删除成功");
    }

    private Map<String, Object> pollToMap(Poll poll) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", poll.getId());
        map.put("title", poll.getTitle());
        map.put("description", poll.getDescription());
        map.put("creator_id", poll.getCreatorId());
        map.put("creator_name", poll.getCreatorName());
        map.put("is_active", poll.getIsActive() ? 1 : 0);
        map.put("created_at", poll.getCreatedAt() != null ? poll.getCreatedAt().toString() : null);
        map.put("expires_at", poll.getExpiresAt() != null ? poll.getExpiresAt().toString() : null);

        try {
            List<String> options = objectMapper.readValue(poll.getOptions(), new TypeReference<List<String>>() {});
            map.put("options", options);
        } catch (JsonProcessingException e) {
            map.put("options", List.of());
        }

        return map;
    }
}