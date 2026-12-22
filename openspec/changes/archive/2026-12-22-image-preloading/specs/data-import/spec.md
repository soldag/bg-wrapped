# Spec Delta

## MODIFIED Requirements

### Requirement: Local file loading
The system SHALL let the user load a BGStats export file (`.json`) by file picker or drag and drop. The file contents SHALL be processed only in the browser and SHALL NOT be sent to any server. The only external requests SHALL be game cover images from the URLs in the export, sent once the user starts a review, which reveal to the BoardGameGeek image CDN which covers the review contains.

#### Scenario: Valid export loaded
- **WHEN** the user selects a valid BGStats export file
- **THEN** the system parses it and offers the year and player selection without any network request carrying the file contents

#### Scenario: Invalid file
- **WHEN** the user selects a file that is not valid JSON or lacks the `plays`, `games` or `players` collections
- **THEN** the system shows an error message explaining that a BGStats JSON export is expected and stays on the load screen
