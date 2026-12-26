# Spec Delta

## MODIFIED Requirements

### Requirement: Anonymous players
Players flagged `isAnonymous` SHALL be excluded from person-based stats: top co-players, standing date, new people, rivalries, discovery partner, new acquaintance, busiest day and most social game. They SHALL still count toward player-count and play stats.

#### Scenario: Anonymous excluded from top co-players
- **WHEN** the anonymous player appears in 40 plays of the year
- **THEN** it is not listed among the top co-players
