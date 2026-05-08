# Java 后端架构设计文档

## 1. 技术栈选择

### 核心框架
- **Java 版本**: JDK 17 (LTS)
- **框架**: Spring Boot 3.2.x
- **构建工具**: Maven 3.9.x

### 数据层
- **ORM**: Spring Data JPA
- **数据库**: H2 Database (开发/测试环境)
- **数据库迁移**: 可选使用 Flyway 或 Liquibase

### 安全认证
- **安全框架**: Spring Security 6.x
- **JWT 库**: jjwt-api 0.12.x (io.jsonwebtoken)
- **密码加密**: Spring Security BCryptPasswordEncoder

### 工具库
- **Lombok**: 简化 POJO 代码
- **MapStruct**: DTO 与 Entity 映射（可选）
- **Validation**: Spring Validation (Hibernate Validator)

## 2. 项目目录结构

```
java-backend/
├── pom.xml                          # Maven 配置文件
├── src/
│   ├── main/
│   │   ├── java/com/voting/app/
│   │   │   ├── VotingApplication.java      # 应用入口
│   │   │   ├── config/                     # 配置类
│   │   │   │   ├── SecurityConfig.java     # Spring Security 配置
│   │   │   │   ├── JwtConfig.java          # JWT 配置属性
│   │   │   │   └── CorsConfig.java         # CORS 配置
│   │   │   ├── controller/                 # 控制器层
│   │   │   │   ├── AuthController.java     # 认证控制器
│   │   │   │   ├── PollController.java     # 投票控制器
│   │   │   │   └── VoteController.java     # 投票记录控制器
│   │   │   ├── dto/                        # 数据传输对象
│   │   │   │   ├── request/
│   │   │   │   │   ├── LoginRequest.java
│   │   │   │   │   ├── RegisterRequest.java
│   │   │   │   │   ├── CreatePollRequest.java
│   │   │   │   │   ├── UpdatePollRequest.java
│   │   │   │   │   └── SubmitVoteRequest.java
│   │   │   │   └── response/
│   │   │   │       ├── AuthResponse.java
│   │   │   │       ├── UserResponse.java
│   │   │   │       ├── PollResponse.java
│   │   │   │       ├── PollListResponse.java
│   │   │   │       ├── VoteResultResponse.java
│   │   │   │       └── VoteCheckResponse.java
│   │   │   ├── entity/                     # JPA 实体类
│   │   │   │   ├── User.java
│   │   │   │   ├── Poll.java
│   │   │   │   └── Vote.java
│   │   │   ├── repository/                 # 数据访问层
│   │   │   │   ├── UserRepository.java
│   │   │   │   ├── PollRepository.java
│   │   │   │   └── VoteRepository.java
│   │   │   ├── service/                    # 业务逻辑层
│   │   │   │   ├── AuthService.java
│   │   │   │   ├── PollService.java
│   │   │   │   ├── VoteService.java
│   │   │   │   └── impl/
│   │   │   │       ├── AuthServiceImpl.java
│   │   │   │       ├── PollServiceImpl.java
│   │   │   │       └── VoteServiceImpl.java
│   │   │   ├── security/                   # 安全相关
│   │   │   │   ├── JwtTokenProvider.java   # JWT 生成与验证
│   │   │   │   ├── JwtAuthenticationFilter.java  # JWT 认证过滤器
│   │   │   │   └── UserDetailsServiceImpl.java  # 用户详情服务
│   │   │   ├── exception/                   # 异常处理
│   │   │   │   ├── GlobalExceptionHandler.java
│   │   │   │   ├── ResourceNotFoundException.java
│   │   │   │   ├── BadRequestException.java
│   │   │   │   └── UnauthorizedException.java
│   │   │   └── util/                        # 工具类
│   │   │       └── DateUtils.java
│   │   └── resources/
│   │       ├── application.yml              # 应用配置
│   │       ├── application-dev.yml          # 开发环境配置
│   │       ├── application-prod.yml          # 生产环境配置
│   │       └── data.sql                      # 初始化数据（可选）
│   └── test/
│       └── java/com/voting/app/
│           ├── controller/
│           │   ├── AuthControllerTest.java
│           │   ├── PollControllerTest.java
│           │   └── VoteControllerTest.java
│           ├── service/
│           │   ├── AuthServiceTest.java
│           │   ├── PollServiceTest.java
│           │   └── VoteServiceTest.java
│           └── repository/
│               └── RepositoryTests.java
└── README.md
```

## 3. 分层架构说明

### 3.1 Controller 层（控制器层）
- 负责处理 HTTP 请求和响应
- 参数校验（使用 @Valid 注解）
- 调用 Service 层处理业务逻辑
- 返回统一的响应格式

### 3.2 Service 层（业务逻辑层）
- 实现核心业务逻辑
- 事务管理（@Transactional）
- 调用 Repository 层进行数据操作
- 业务异常处理

### 3.3 Repository 层（数据访问层）
- 继承 JpaRepository 接口
- 自定义查询方法（使用 @Query 或方法命名约定）
- 数据持久化操作

### 3.4 Entity 层（实体层）
- JPA 实体类，映射数据库表
- 使用 Lombok 注解简化代码
- 定义实体关系（@OneToMany, @ManyToOne 等）

### 3.5 DTO 层（数据传输对象）
- Request DTO: 封装请求参数
- Response DTO: 封装响应数据
- 避免直接暴露实体类

## 4. API 接口设计（与 Node.js 后端完全兼容）

### 4.1 认证接口

#### POST /api/auth/register
**请求体:**
```json
{
  "username": "string",
  "password": "string"
}
```
**响应体:**
```json
{
  "message": "注册成功",
  "token": "jwt_token_string"
}
```

#### POST /api/auth/login
**请求体:**
```json
{
  "username": "string",
  "password": "string"
}
```
**响应体:**
```json
{
  "message": "登录成功",
  "token": "jwt_token_string"
}
```

#### GET /api/auth/me
**请求头:**
```
Authorization: Bearer <jwt_token>
```
**响应体:**
```json
{
  "id": 1,
  "username": "string",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

### 4.2 投票接口

#### GET /api/polls
**响应体:**
```json
[
  {
    "id": 1,
    "title": "string",
    "description": "string",
    "options": ["选项1", "选项2"],
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "expiresAt": "2024-12-31T23:59:59.000Z",
    "creatorId": 1
  }
]
```

#### GET /api/polls/{id}
**响应体:**
```json
{
  "id": 1,
  "title": "string",
  "description": "string",
  "options": ["选项1", "选项2"],
  "isActive": true,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "expiresAt": "2024-12-31T23:59:59.000Z",
  "creatorId": 1
}
```

#### POST /api/polls
**请求头:**
```
Authorization: Bearer <jwt_token>
```
**请求体:**
```json
{
  "title": "string",
  "description": "string",
  "options": ["选项1", "选项2"],
  "expiresAt": "2024-12-31T23:59:59.000Z"
}
```

#### PUT /api/polls/{id}
**请求头:**
```
Authorization: Bearer <jwt_token>
```
**请求体:**
```json
{
  "title": "string",
  "description": "string",
  "isActive": true,
  "expiresAt": "2024-12-31T23:59:59.000Z"
}
```

#### DELETE /api/polls/{id}
**请求头:**
```
Authorization: Bearer <jwt_token>
```

### 4.3 投票记录接口

#### POST /api/votes
**请求头:**
```
Authorization: Bearer <jwt_token>
```
**请求体:**
```json
{
  "pollId": 1,
  "optionIndex": 0
}
```

#### GET /api/votes/check/{pollId}
**请求头:**
```
Authorization: Bearer <jwt_token>
```
**响应体:**
```json
{
  "hasVoted": true,
  "optionIndex": 0
}
```

#### GET /api/votes/results/{pollId}
**响应体:**
```json
{
  "pollId": 1,
  "totalVotes": 100,
  "results": [
    { "optionIndex": 0, "count": 60 },
    { "optionIndex": 1, "count": 40 }
  ]
}
```

## 5. 数据库实体设计

### 5.1 User 实体
```java
@Entity
@Table(name = "users")
@Data
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String username;

    @Column(nullable = false)
    private String password;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @OneToMany(mappedBy = "creator", cascade = CascadeType.ALL)
    private List<Poll> polls;

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL)
    private List<Vote> votes;
}
```

### 5.2 Poll 实体
```java
@Entity
@Table(name = "polls")
@Data
public class Poll {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String options;  // JSON 数组存储

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "creator_id", nullable = false)
    private User creator;

    @Column(name = "is_active")
    private Boolean isActive = true;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "expires_at")
    private LocalDateTime expiresAt;

    @OneToMany(mappedBy = "poll", cascade = CascadeType.ALL)
    private List<Vote> votes;
}
```

### 5.3 Vote 实体
```java
@Entity
@Table(name = "votes", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"poll_id", "user_id"})
})
@Data
public class Vote {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "poll_id", nullable = false)
    private Poll poll;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "option_index", nullable = false)
    private Integer optionIndex;

    @Column(name = "created_at")
    private LocalDateTime createdAt;
}
```

## 6. Spring Security 配置

### 6.1 SecurityConfig.java 核心配置
```java
@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthFilter;
    private final AuthenticationProvider authenticationProvider;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers("/h2-console/**").permitAll()
                .anyRequest().authenticated()
            )
            .headers(headers -> headers.frameOptions(HeadersConfigurer.FrameOptionsConfig::disable))
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )
            .authenticationProvider(authenticationProvider)
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
```

### 6.2 JWT 配置
```yaml
# application.yml
jwt:
  secret: your-256-bit-secret-key-here-minimum-32-characters
  expiration: 86400000  # 24小时（毫秒）
```

## 7. 应用配置

### application.yml
```yaml
spring:
  application:
    name: voting-app

  datasource:
    url: jdbc:h2:mem:votingdb
    driver-class-name: org.h2.Driver
    username: sa
    password:

  jpa:
    database-platform: org.hibernate.dialect.H2Dialect
    hibernate:
      ddl-auto: create-drop
    show-sql: true
    properties:
      hibernate:
        format_sql: true

  h2:
    console:
      enabled: true
      path: /h2-console

server:
  port: 3001

jwt:
  secret: your-256-bit-secret-key-here-minimum-32-characters
  expiration: 86400000
```

### application-prod.yml (生产环境)
```yaml
spring:
  datasource:
    url: jdbc:h2:file:./data/votingdb
    driver-class-name: org.h2.Driver
    username: ${DB_USERNAME:sa}
    password: ${DB_PASSWORD:}

  jpa:
    hibernate:
      ddl-auto: validate
    show-sql: false

jwt:
  secret: ${JWT_SECRET}
  expiration: ${JWT_EXPIRATION:86400000}
```

## 8. Maven 依赖 (pom.xml)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0
         https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.2.0</version>
        <relativePath/>
    </parent>

    <groupId>com.voting</groupId>
    <artifactId>voting-app</artifactId>
    <version>1.0.0</version>
    <name>voting-app</name>
    <description>Voting Application Backend</description>

    <properties>
        <java.version>17</java.version>
        <jjwt.version>0.12.3</jjwt.version>
    </properties>

    <dependencies>
        <!-- Spring Boot Starters -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-data-jpa</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-security</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-validation</artifactId>
        </dependency>

        <!-- Database -->
        <dependency>
            <groupId>com.h2database</groupId>
            <artifactId>h2</artifactId>
            <scope>runtime</scope>
        </dependency>

        <!-- JWT -->
        <dependency>
            <groupId>io.jsonwebtoken</groupId>
            <artifactId>jjwt-api</artifactId>
            <version>${jjwt.version}</version>
        </dependency>
        <dependency>
            <groupId>io.jsonwebtoken</groupId>
            <artifactId>jjwt-impl</artifactId>
            <version>${jjwt.version}</version>
            <scope>runtime</scope>
        </dependency>
        <dependency>
            <groupId>io.jsonwebtoken</groupId>
            <artifactId>jjwt-jackson</artifactId>
            <version>${jjwt.version}</version>
            <scope>runtime</scope>
        </dependency>

        <!-- Lombok -->
        <dependency>
            <groupId>org.projectlombok</groupId>
            <artifactId>lombok</artifactId>
            <optional>true</optional>
        </dependency>

        <!-- Testing -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-test</artifactId>
            <scope>test</scope>
        </dependency>
        <dependency>
            <groupId>org.springframework.security</groupId>
            <artifactId>spring-security-test</artifactId>
            <scope>test</scope>
        </dependency>
    </dependencies>

    <build>
        <plugins>
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
                <configuration>
                    <excludes>
                        <exclude>
                            <groupId>org.projectlombok</groupId>
                            <artifactId>lombok</artifactId>
                        </exclude>
                    </excludes>
                </configuration>
            </plugin>
        </plugins>
    </build>
</project>
```

## 9. 启动方式

### 开发环境
```bash
# 克隆项目后
cd java-backend

# 编译项目
mvn clean install

# 运行开发服务器
mvn spring-boot:run

# 或使用 jar 文件运行
java -jar target/voting-app-1.0.0.jar
```

### 生产环境
```bash
# 打包
mvn clean package -DskipTests

# 运行
java -jar -Dspring.profiles.active=prod target/voting-app-1.0.0.jar
```

## 10. 与 Node.js 后端的兼容性说明

### 10.1 API 兼容性
- 所有 API 路径与 Node.js 版本完全一致
- 请求/响应格式保持一致
- JWT Token 格式兼容
- HTTP 状态码行为一致

### 10.2 数据兼容性
- H2 数据库支持与 SQLite 相同的数据类型
- 时间格式统一使用 ISO 8601 格式
- JSON 序列化保持一致

### 10.3 端口配置
- 开发环境默认端口: 3001（避免与 Node.js 后端冲突）
- 可通过 `server.port` 配置修改

### 10.4 CORS 配置
- 允许前端跨域访问
- 支持的请求方法和头部与原后端一致

## 11. 后续扩展建议

1. **数据库迁移**: 考虑使用 Flyway 或 Liquibase 进行数据库版本管理
2. **缓存层**: 添加 Spring Cache + Redis 提升性能
3. **API 文档**: 集成 SpringDoc OpenAPI 生成 Swagger 文档
4. **监控**: 添加 Spring Boot Actuator 和 Micrometer
5. **日志**: 配置 Logback 或 Log4j2 进行日志管理
6. **容器化**: 添加 Dockerfile 支持 Docker 部署