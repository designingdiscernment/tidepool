-- Tidepool: the prompt set. Run after schema.sql, and after your user exists
-- (Authentication > Users). Safe to run again: a prompt that is already there is left alone.
--
-- Prompts with no pillar that belong to a per-pillar ritual (full moon, tide turn) are asked
-- once for each pillar; the answer row says which.
--
-- Not here yet: each pillar's weekly prompt (ritual 'weekly', keys weekly.<pillar>). They come
-- from the PRD section "Pillars and what gets tracked", which docs/prd.md does not have in its
-- current form. Add them here as rows like the commented example at the bottom.

do $$
declare me uuid;
begin
  select id into me from auth.users order by created_at limit 1;
  if me is null then
    raise exception 'Add your user first: Authentication > Users > Add user.';
  end if;

  insert into public.prompts (user_id, key, ritual, pillar, text, helper, chips, "order")
  values
    -- Tide check: energy, up to three taps, one optional line.
    (me, 'tide.energy',   'tide', null, 'How much is there to give today?', null, '["Low", "Mid", "High"]', 1),
    (me, 'tide.happened', 'tide', null, 'Did any of these happen today?', 'Up to three.', null, 2),
    (me, 'tide.line',     'tide', null, 'One line, if you want.', null, null, 3),

    -- Sunday refresh. The read-back of last week has no question, so it has no row.
    (me, 'sun.last',   'sunday', null, 'Last week''s anchor.', 'Carry it, shrink it, or let it go.', '["Carry", "Shrink", "Let go"]', 1),
    (me, 'sun.anchor', 'sunday', null, 'What has to move this week for the week to feel worthwhile?', 'One main anchor.', null, 2),
    (me, 'sun.small',  'sunday', null, 'Its smallest version', 'The version for a small day.', null, 3),
    (me, 'sun.focus',  'sunday', null, 'Which pillars deserve attention this week?', 'One to three.', null, 4),
    (me, 'sun.leave',  'sunday', null, 'What are you deliberately leaving out?', null, null, 5),

    -- Wednesday check.
    (me, 'wed.moving',   'wednesday', null, 'What''s moving?', null, null, 1),
    (me, 'wed.drifting', 'wednesday', null, 'What''s drifting?', null, '["Avoided", "Too big"]', 2),
    (me, 'wed.change',   'wednesday', null, 'One change before Sunday.', null, '["Reschedule", "Shrink", "Ask for help", "Make a direct ask", "Drop it"]', 3),

    -- Full moon: three for each pillar.
    (me, 'moon.true', 'fullmoon', null, 'What''s becoming more true?', null, null, 1),
    (me, 'moon.way',  'fullmoon', null, 'What''s in the way?', null, null, 2),
    (me, 'moon.next', 'fullmoon', null, 'Keep, shift or let go?', null, '["Keep", "Shift", "Let go"]', 3),

    -- Tide turn: for each pillar.
    (me, 'turn.decide', 'tideturn', null, 'This quarter''s marker.', null, '["Kept", "Met", "Re-scope", "Rest it on purpose"]', 1),
    (me, 'turn.note',   'tideturn', null, 'A line for the quarter, if you want.', null, null, 2),

    -- Return, after five or more quiet days.
    (me, 'return.slipped', 'return', null, 'Let''s keep it real. What slipped?', null, null, 1)

    -- (me, 'weekly.body', 'weekly', 'body', '<the sea palm''s weekly prompt>', null, null, 1),
  on conflict (user_id, key, active_from) do nothing;
end $$;
