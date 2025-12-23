flowchart TD
Start[User Login] --> InitTimers["Initialize Timers
1. Warning Timer (25 minutes)
2. Logout Timer (30 minutes)
3. Keep-Alive Timer (10 minutes)"]

    %% User Activity Flow
    InitTimers --> UserActivity{"User Activity"}
    UserActivity -->|"User click/touch/keyboard action"| ResetTimers["Reset warning and logout timers"]
    ResetTimers --> UserActivity

    %% Keep-Alive Flow
    InitTimers --> KeepAliveTimer["API call every 10 minutes"]
    KeepAliveTimer --> CallAPI["Call validateToken API"]
    CallAPI --> KeepAliveTimer

    %% Warning Flow
    UserActivity -->|"No activity for 25 minutes"| ShowWarning["Show warning dialog"]
    ShowWarning --> UserResponse{"User Response"}
    UserResponse -->|"Click Confirm"| ValidateAndReset["Call validateToken
    Reset timers"]
    ValidateAndReset --> UserActivity
    UserResponse -->|"Ignore warning"| ContinueWaiting["Continue waiting"]

    %% Timeout Flow
    ContinueWaiting --> |"5 more minutes of inactivity"| IdleTimeout["Session timeout"]
    IdleTimeout --> Logout["Log out user"]
    Logout --> RedirectLogin["Redirect to login page"]
    RedirectLogin --> ShowMessage["Show timeout message"]

    %% Styles
    classDef process fill:#d4f1f9,stroke:#333,stroke-width:1px
    classDef decision fill:#ffebcc,stroke:#333,stroke-width:1px
    classDef endpoint fill:#d5e8d4,stroke:#333,stroke-width:1px

    class InitTimers,ResetTimers,CallAPI,ShowWarning,ValidateAndReset,ContinueWaiting,Logout,RedirectLogin,ShowMessage,KeepAliveTimer process
    class UserActivity,UserResponse decision
    class Start,IdleTimeout endpoint
