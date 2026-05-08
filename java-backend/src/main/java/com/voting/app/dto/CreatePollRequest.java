package com.voting.app.dto;

import lombok.Data;
import java.util.List;

@Data
public class CreatePollRequest {
    private String title;
    private String description;
    private List<String> options;
}