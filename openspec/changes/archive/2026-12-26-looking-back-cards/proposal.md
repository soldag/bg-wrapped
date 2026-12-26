# Proposal

## Why

The review looks at the selected year almost in isolation. Only a few cards, such as Rediscovered and Reunion, connect it to earlier years, so it misses some of the best stories in a long play log: milestones reached, habits that lasted and favorites that faded.

## What Changes

New cards:

- **Milestone** (P12, Plays): the round-numbered play reached in the year ("your 1,500th play"), with its game and date.
- **Cooled off** (G12, Games): the game played a lot the year before and hardly at all this year.
- **Keepers** (G13, Games): how many of last year's new games are still being played.
- **Standing date** (S7, Social): the longest run of weeks in a row with the same person.

Removed card:

- **One-Hit Wonder** (G9), so the story doesn't grow by a card for every new one. The story gets 3 cards longer at most.

Additions to existing cards:

- **Plays** (P1) and **Different games** (G1): a note when the year is a new record.
- **New to you** (G2): how many of the new games were played at least 3 times.
- **Top games** (G4): a note when one of the games was played very often on a single day.
- **Win rates** (C1): the month with the best win rate.
- **Win streak** (C4): a note on the longest losing streak, when it was at least as long as the win streak.

Out of scope: a favorite designer card, new badges, changes to the summary card, and sharing single cards.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `play-stats`: new stats for play milestones, cooled-off games and keepers; records and repeated new games in the totals; the most plays of a top game on one day.
- `social-stats`: new stat for the standing date.
- `competition-stats`: best month in the win rates; longest losing streak in the streaks.
- `gamer-profile`: One-Hit Wonder is removed from the outlier stats.
- `data-import`: the standing date leaves out anonymous players.
- `wrapped-presentation`: the card catalog gets the 4 new cards, loses One-Hit Wonder, and describes the additions.

## Impact

- Code: new stats and cards, small extensions to the totals, top games, win rates and streaks, and their cards; the One-Hit Wonder stat, card, texts and tests are deleted.
- Data: everything needed is already imported. No new dependencies or network requests, apart from the covers of the 2 new cards that show a game.
- Texts: new English and German messages, drafted in the design.
