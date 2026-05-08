package com.voting.app.service;

import com.voting.app.dto.LoginRequest;
import com.voting.app.dto.RegisterRequest;
import com.voting.app.entity.User;
import com.voting.app.repository.UserRepository;
import com.voting.app.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;

    public Map<String, Object> register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("用户名已存在");
        }

        User user = new User();
        user.setUsername(request.getUsername());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user = userRepository.save(user);

        String token = jwtUtils.generateToken(user.getId(), user.getUsername());

        Map<String, Object> response = new HashMap<>();
        response.put("message", "注册成功");
        response.put("token", token);
        response.put("user", Map.of("id", user.getId(), "username", user.getUsername()));
        return response;
    }

    public Map<String, Object> login(LoginRequest request) {
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("用户名或密码错误"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("用户名或密码错误");
        }

        String token = jwtUtils.generateToken(user.getId(), user.getUsername());

        Map<String, Object> response = new HashMap<>();
        response.put("message", "登录成功");
        response.put("token", token);
        response.put("user", Map.of("id", user.getId(), "username", user.getUsername()));
        return response;
    }

    public Map<String, Object> getCurrentUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("用户不存在"));

        return Map.of("id", user.getId(), "username", user.getUsername());
    }
}