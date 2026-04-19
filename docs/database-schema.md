# BuddyBurn Database Schema (MySQL)

```mermaid
erDiagram
  users ||--|| profiles : has
  users ||--o{ weight_logs : records
  users ||--o{ daily_logs : records
  users ||--o{ goals : creates
  users ||--|| user_pets : adopts
  pets ||--o{ user_pets : chosen_by
  users ||--o{ pet_daily_states : evolves

  users {
    bigint id PK
    varchar email UK
    varchar password_hash
    timestamp created_at
  }

  profiles {
    bigint user_id PK,FK
    decimal height_cm
    decimal current_weight_kg
    tinyint age
    enum sex
    enum activity_level
    decimal activity_factor
    decimal bmr
    decimal tdee
    boolean onboarding_completed
    timestamp updated_at
  }

  weight_logs {
    bigint id PK
    bigint user_id FK
    date log_date
    decimal weight_kg
    timestamp created_at
  }

  daily_logs {
    bigint id PK
    bigint user_id FK
    date log_date
    int intake_kcal
    smallint exercise_minutes
    int burned_kcal
    json exercise_tags_json
    varchar note
  }

  goals {
    bigint id PK
    bigint user_id FK
    enum goal_type
    date start_date
    date end_date
    int target_delta_min
    int target_delta_max
    enum status
  }

  pets {
    tinyint id PK
    enum species UK
    varchar display_name
    varchar image_url
    enum base_stage
  }

  user_pets {
    bigint id PK
    bigint user_id UK,FK
    tinyint pet_id FK
    timestamp adopted_at
    enum current_stage
    smallint health_score
    smallint mood_score
  }

  pet_daily_states {
    bigint id PK
    bigint user_id FK
    date log_date
    int delta_kcal
    decimal trend_score_7d
    enum stage
    enum mood
  }
```
