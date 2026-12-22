-- Tidepool: the prompt set. Run after schema.sql, and after your user exists
-- (Authentication > Users). Safe to run again: a prompt that is already there is left alone.
--
-- Prompts with no pillar that belong to a per-pillar ritual (full moon, tide turn) are asked
-- once for each pillar; the answer row says which.
--
-- The words are Beth's, from docs/prd.md ("Prompts, mostly in Beth's own words" and the weekly
-- prompt column of the pillar table). Change them there first.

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
    (me, 'tide.energy',   'tide', null, 'How much energy today?', null, '["Low", "Mid", "High"]', 1),
    (me, 'tide.happened', 'tide', null, 'Did any of these happen today?', 'Up to three.', null, 2),
    (me, 'tide.line',     'tide', null, 'One line, if you want.', null, null, 3),

    -- Sunday refresh. The read-back of last week has no question, so it has no row.
    (me, 'sun.last',   'sunday', null, 'Last week''s anchor.', 'Carry it, shrink it, or let it go.', '["Carry", "Shrink", "Let go"]', 1),
    (me, 'sun.anchor', 'sunday', null, 'What has to move this week for the week to feel worthwhile?', 'One main anchor.', null, 2),
    (me, 'sun.small',  'sunday', null, 'What''s the smallest version of the anchor?', 'The version for a small day.', null, 3),
    (me, 'sun.focus',  'sunday', null, 'Which one to three pillars deserve attention?', null, null, 4),
    (me, 'sun.leave',  'sunday', null, 'What am I deliberately leaving out?', null, null, 5),

    -- Wednesday check.
    (me, 'wed.moving',   'wednesday', null, 'What''s moving?', null, null, 1),
    (me, 'wed.drifting', 'wednesday', null, 'What''s drifting because I''m avoiding it, or because the plan was too big?', null, '["Avoided", "Too big"]', 2),
    (me, 'wed.change',   'wednesday', null, 'What one change will I make before Sunday?', null, '["Reschedule", "Shrink", "Ask for help", "Make a direct ask", "Drop it"]', 3),

    -- Full moon: three for each pillar.
    (me, 'moon.true', 'fullmoon', null, 'What''s becoming more true?', null, null, 1),
    (me, 'moon.way',  'fullmoon', null, 'What''s getting in the way?', null, null, 2),
    (me, 'moon.next', 'fullmoon', null, 'Keep, shift, or let go?', null, '["Keep", "Shift", "Let go"]', 3),

    -- Tide turn: for each pillar.
    (me, 'turn.decide', 'tideturn', null, 'Did this quarter move the compass? Keep it, re-scope it, or rest it on purpose?', null, '["Kept", "Met", "Re-scope", "Rest it on purpose"]', 1),
    (me, 'turn.note',   'tideturn', null, 'A line for the quarter, if you want.', null, null, 2),

    -- Return, after seven or more quiet days.
    (me, 'return.slipped', 'return', null, 'Let''s keep it real. What slipped?', null, null, 1),

    -- Weekly, per pillar. On Sunday only the pillars picked for attention ask theirs.
    (me, 'weekly.lead',   'weekly', 'lead',   'What did I do this week to move toward better work? Where did I lead, and where did I take on a gap that wasn''t mine?', null, null, 1),
    (me, 'weekly.body',   'weekly', 'body',   'Did I make time for the strength work I planned? If I missed it, was the plan too big, or did I avoid it?', null, null, 2),
    (me, 'weekly.voice',  'weekly', 'voice',  'What idea moved forward? What''s its next step, and when have I protected time for it?', null, null, 3),
    (me, 'weekly.wealth', 'weekly', 'wealth', 'What did my money make possible this week? Did any spending trade a longer-term choice for a short-term mood?', null, null, 4),
    (me, 'weekly.play',   'weekly', 'play',   'What did I do because I wanted to? Who did I enjoy being with? Was there room for my needs in the connection?', null, null, 5),
    (me, 'weekly.home',   'weekly', 'home',   'What''s the next real step toward the move, or toward feeling at home where I am?', null, null, 6)
  on conflict (user_id, key, active_from) do nothing;
end $$;
