# DeepSoul App Environment Setup Guide

This document explains how to set up and use different environments in the DeepSoul app.
**Note:** For environment management, we need to maintain environment variables in two separate locations:

1. `.env.{environment}` files for local development
2. `eas.json` configurations for EAS cloud builds

This dual setup is necessary because EAS remote builds cannot access local `.env` files, while local development benefits from the flexibility of environment-specific files.

## Environment Overview

The app supports four environments:

- **Development**: For local development and testing
- **Staging**: For integration testing and QA
- **Preprod**: For pre-release verification
- **Production**: For the live app

## Environment Configuration

We use two different approaches for environment configuration:

1. **Local Development**: Uses `.env.{environment}` files
2. **EAS Builds**: Uses settings in eas.json

### 1. Local Environment Files

Create the following files in the project root:

```
.env.development
.env.staging
.env.preprod
.env.production
```

Each file should contain environment variables with the `EXPO_PUBLIC_` prefix:

```
# Example .env.staging
EXPO_PUBLIC_APP_ENV=staging
EXPO_PUBLIC_BACKEND_URL=https://api.staging.deepsoul.app
EXPO_PUBLIC_AUTHORIZATION_APP_CODE=APP_CODE_STAGING
EXPO_PUBLIC_AUTHGEAR_CLIENT_ID=staging_client_id_value
EXPO_PUBLIC_AUTHGEAR_END_POINT=https://deepsoulai-mp0l7h.authgear.cloud
EXPO_PUBLIC_AUTHGEAR_REDIRECT_URI=com.example.myapp://host/path
```

### 2. EAS Build Configuration

For remote builds using EAS, the environment variables are defined in eas.json:

```json
{
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "env": {
        "APP_ENV": "development",
        "EXPO_PUBLIC_BACKEND_URL": "https://api-staging.deepsoul.app",
        "EXPO_PUBLIC_AUTHORIZATION_APP_CODE": "APP_CODE_STAGING",
        "EXPO_PUBLIC_AUTHGEAR_CLIENT_ID": "staging_client_id",
        "EXPO_PUBLIC_AUTHGEAR_END_POINT": "https://deepsoulai-mp0l7h.authgear.cloud",
        "EXPO_PUBLIC_AUTHGEAR_REDIRECT_URI": "com.example.myapp://host/path"
      }
    },
    "staging": {
      "distribution": "internal",
      "env": {
        "APP_ENV": "staging",
        "EXPO_PUBLIC_BACKEND_URL": "https://api-staging.deepsoul.app",
        "EXPO_PUBLIC_AUTHORIZATION_APP_CODE": "APP_CODE_STAGING"
        // Other variables...
      }
    }
    // Other environments...
  }
}
```

## Running Locally

### Using Different Environments

To run the app locally using a specific environment:

```bash
# Development environment
NODE_ENV=development npx expo start --clear

# Staging environment
NODE_ENV=staging npx expo start --clear

# Preprod environment
NODE_ENV=preprod npx expo start --clear

# Production environment
NODE_ENV=production npx expo start --clear
```

### Running on Simulators

To run directly on iOS simulator with a specific environment:

```bash
NODE_ENV=development npx expo run:ios
NODE_ENV=staging npx expo run:ios

prepare .env
NODE_ENV=staging npx expo prebuild -p ios
NODE_ENV=production npx expo prebuild
```

For Android:

```bash
NODE_ENV=development npx expo run:android
NODE_ENV=staging npx expo run:android
```

## Building with EAS

When building with EAS, environment variables come from eas.json, not from local `.env` files.

### Building for Different Environments

```bash
# Development build ios
eas build --profile development --platform ios

# Staging build ios
eas build --profile staging --platform ios

# Preprod build ios
eas build --profile preprod --platform ios

# Production build ios
eas build --profile production --platform ios

# https://github.com/expo/expo/issues/28309
```

Replace ios with `android` for Android builds, or use `all` for both platforms.

## Accessing Environment Variables in Code

Access variables directly using `process.env`:

```javascript
// In any file, access variables directly:
```

Example in a component:

```jsx
import React from 'react';
import { Text, View } from 'react-native';

export default function EnvironmentInfo() {
  return (
    <View>
      <Text>Environment: {process.env.EXPO_PUBLIC_APP_ENV}</Text>
      <Text>API URL: {process.env.EXPO_PUBLIC_BACKEND_URL}</Text>
    </View>
  );
}
```

## Important Notes

1. Always use `EXPO_PUBLIC_` prefix for variables that need to be accessible in client code
2. Don't commit `.env` files to git (add them to .gitignore)
3. The eas.json file contains all environment variables needed for cloud builds
4. Local development uses `.env` files while EAS builds use eas.json configuration
