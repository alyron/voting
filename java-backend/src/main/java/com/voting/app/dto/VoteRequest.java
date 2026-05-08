package com.voting.app.dto;

import lombok.Data;

@Data
public class VoteRequest {
    private Long pollId;
    private Integer optionIndex;
}