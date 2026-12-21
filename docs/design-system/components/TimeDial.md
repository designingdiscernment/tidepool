# TimeDial

A round glass dial for previewing any hour or day of 2027; the pool relights live as it turns.

## Anatomy

- **Inner ring:** 24 hours. The `sun`-colored puck marks the hour.
- **Outer ring:** days of the month. Ritual days carry marks: an open ring for Sundays (anchor), Wednesdays (drift check), and a filled `sun` disc for the full moon.
- **Center:** time in Doto (`date-large`) and the month. Arrows step through months.
- **Now:** returns to the real clock in one tap.

## The consumer provides

- The current preview time and a change handler. The whole page reads its light theme from this time.

## Rules

- Opens from the `NavBar` clock as a popover and closes after a time is chosen. It never stays over the pool.
- Snaps gently to ritual moments while dragging.
- Keyboard: arrows move an hour, Shift with arrows moves a day.
- While previewing, a glass banner says so ("Previewing Sunday, January 31, 9 PM"), and anything entered is discarded on returning to now.
