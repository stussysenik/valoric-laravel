# Spec: Real-time Progress

> Specification delta for the Real-time Progress change.

---

## ADDED Requirements

### Requirement: Reverb Configuration
The application SHALL be configured to use Laravel Reverb for WebSocket communication.

#### Scenario: Reverb starts
- **WHEN** `php artisan reverb:start` is run
- **THEN** the WebSocket server starts on the configured port
- **AND** it accepts authenticated connections

#### Scenario: Reverb configuration
- **WHEN** the application boots
- **THEN** the broadcast driver is set to `reverb`
- **AND** the Reverb app ID, key, and secret are configured

---

### Requirement: Private User Channels
Each user SHALL have a private channel for receiving their own generation updates.

#### Scenario: Channel authorization
- **WHEN** a user attempts to subscribe to `private-user.{id}`
- **THEN** authorization is granted only if the authenticated user's ID matches the channel ID

#### Scenario: Unauthorized subscription rejected
- **WHEN** a user attempts to subscribe to another user's private channel
- **THEN** the subscription is rejected with a 403

---

### Requirement: Generation Status Events
Generation status changes SHALL broadcast events to the user's private channel.

#### Scenario: Status updated event
- **WHEN** a generation's status changes (pending → processing → completed/failed)
- **THEN** a `GenerationStatusUpdated` event is broadcast
- **AND** the event includes the generation ID, new status, and timestamp

#### Scenario: Completed event
- **WHEN** a generation completes successfully
- **THEN** a `GenerationCompleted` event is broadcast
- **AND** the event includes the Build ID for redirect

#### Scenario: Failed event
- **WHEN** a generation fails
- **THEN** a `GenerationFailed` event is broadcast
- **AND** the event includes the error message

---

### Requirement: Frontend Real-time Listener
The generation detail page SHALL listen for status events and update the UI in real-time.

#### Scenario: Live status update
- **WHEN** a `GenerationStatusUpdated` event is received
- **THEN** the status badge updates without page reload
- **AND** a brief animation plays to draw attention

#### Scenario: Auto-redirect on completion
- **WHEN** a `GenerationCompleted` event is received
- **THEN** the page redirects to the Build detail page after a 1-second delay
- **AND** a success toast is shown

#### Scenario: Error display on failure
- **WHEN** a `GenerationFailed` event is received
- **THEN** the error message is displayed inline
- **AND** a retry button becomes visible

---

### Requirement: Progress Indicator Component
A reusable progress indicator SHALL visualize generation status.

#### Scenario: Pending state
- **WHEN** a generation is pending
- **THEN** a spinner with "Queued..." label is shown

#### Scenario: Processing state
- **WHEN** a generation is processing
- **THEN** an animated indicator with "Generating..." label is shown

#### Scenario: Completed state
- **WHEN** a generation is completed
- **THEN** a checkmark with "Complete" label is shown

#### Scenario: Failed state
- **WHEN** a generation is failed
- **THEN** an X icon with "Failed" label and error message is shown
