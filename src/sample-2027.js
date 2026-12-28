// The sample year: a lived-in 2027 for the portfolio demo (?demo). Never written to private storage.
// Handwritten from December 2026 to January 6, 2027 (that day is the reference frame: Leadership and
// Connection and play out, Strong body, My voice and Home and harbor settled, Quiet wealth tucked away).
// From January 7 on it is generated from the pools below with a fixed seed, so every visit sees the same year.
// Words and dates only: no counts, no friends by name, no balances.

const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const RNG = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// [anchor, smallest version, headline]; one per week from Monday, January 4
const ANCHORS = [
  ['Finish the retreat essay draft', 'Write one bad sentence', 'One essay, out of your head.'],
  ['Send the essay to one reader', 'Pick the reader', 'One reader, one draft.'],
  ['Run the design review without slides', 'Write the three questions', 'Questions, not answers.'],
  ['Book the March neighborhood visit', 'Look at dates', 'One date on the calendar.'],
  ['Outline the Discernment talk', 'List the parts', 'The talk, roughly.'],
  ['Get back under the barbell', 'Ten minutes of anything', 'Back under the bar.'],
  ['Rewrite the team principles', 'Fix one principle', 'Principles, take two.'],
  ['Plan a day outside with someone I like', 'Send one message', 'Outside, with company.'],
  ['Sort the hall closet', 'One shelf', 'One closet, then done.'],
  ['Draft the critique-as-care essay', 'Write the opening', 'Critique as care.'],
  ['Prep the quarterly money check', 'Open the money page', 'Money, quietly.'],
  ['Travel week: keep it small', 'Walk somewhere new', 'Small week, on purpose.'],
  ['Travel week: one note a day', 'One note', 'Notes from the road.'],
  ['Visit Bay Area neighborhoods', 'Walk one street', 'See it in person.'],
  ['Pitch the talk to the conference', 'Write the title', 'One pitch out.'],
  ['Hand off the onboarding project', 'Write the handoff doc', 'Let go of one thing.'],
  ['Build a silly tide pool site for fun', 'Open the sketch', 'Build something silly.'],
  ['Pick the move date', 'Ask for quotes', 'A date to move toward.'],
  ['Edit the retreat essay with fresh eyes', 'Read it aloud once', 'Fresh eyes on old words.'],
  ['Plan mentoring sessions for the new designers', 'Book the first one', 'Teach the thing.'],
  ['Start the storage unit sort', 'One box', 'One box at a time.'],
  ['Publish the retreat essay', 'Hit publish', 'Out in the world.'],
  ['Try the climbing gym again', 'Pack the shoes', 'Up the wall.'],
  ['Decline the meetings I am not needed in', 'Decline one', 'Fewer rooms.'],
  ['Book the movers', 'Get one quote', 'Movers, booked.'],
  ['Write the talk script', 'Write the opening minute', 'The talk, on paper.'],
  ['Give the talk', 'Practice once', 'Say it out loud.'],
  ['Pack the studio', 'Pack one shelf', 'Pack the books last.'],
  ['Move week: just get there', 'Eat something good', 'Just get there.'],
  ['Unpack the kitchen first', 'One drawer', 'Kitchen first.'],
  ['Find the new gym', 'Walk past it', 'Find the new gym.'],
  ['Hang one thing on the new walls', 'Pick the print', 'One thing on the wall.'],
  ['Meet the neighbors', 'Say hello once', 'Hello, neighbors.'],
  ['Restart the morning pages', 'Fifteen minutes', 'Back to the page.'],
  ['Lead the fall planning offsite', 'Draft the agenda', 'Plan the fall.'],
  ['Write the essay about moving', 'Write the first line', 'Moving, in words.'],
  ['Money ritual, new city edition', 'Open the page', 'Money, new map.'],
  ['Find a weekly game to join', 'Look one up', 'A regular game.'],
  ['Ask for the bigger scope', 'Write the ask', 'Ask for the room.'],
  ['Ship the first Discernment newsletter', 'Draft the subject line', 'First issue out.'],
  ['Make the desk by the window real', 'Move the lamp', 'A desk by the window.'],
  ['Start the new strength program', 'Do day one', 'New program, day one.'],
  ['Send the next newsletter issue', 'Pick the topic', 'The next issue.'],
  ['Host a small dinner', 'Pick a date', 'A table with friends.'],
  ['Write the year-end team notes', 'One paragraph', 'Notes for the team.'],
  ['Plan the holidays with family', 'Book the trip', 'Home for the holidays.'],
  ['Draft next year\'s compass lines', 'One pillar', 'Looking ahead, lightly.'],
  ['Rest week', 'Nap', 'Rest is the plan.'],
  ['Collect the year into the essay pack', 'Open the export', 'The year, on one page.'],
  ['Last tidy of the year', 'One drawer', 'Clear the decks.'],
  ['Quiet week, holiday light', 'Walk outside', 'Quiet week.'],
  ['Close the year gently', 'Write one line about it', 'Close the year gently.'],
];
// Which pillar each week's anchor belongs to, in order: v voice, l lead, h home, b body, p play, w wealth.
const ANCHOR_P = 'vvlhvblphvwpvhvlphvlhvblhvvhhhbhpvlvwplvhbvplplbvhpv';
const PKEY = { v: 'voice', l: 'lead', h: 'home', b: 'body', p: 'play', w: 'wealth' };
// Some weeks carry a second anchor: week index -> [anchor, smallest version, pillar]
const SECOND = {
  0: ['Revise the leadership case study', 'Fix the opening page', 'lead'], 3: ['Three strength sessions', 'One session', 'body'],
  6: ['Send the essay to the newsletter list', 'Write the intro line', 'voice'], 9: ['Walk a new trail with Rue', 'Pick the trail', 'play'],
  15: ['Money ritual, first Sunday', 'Open the page', 'wealth'], 19: ['Draft the talk abstract', 'One paragraph', 'voice'],
  24: ['Sort the bookshelves', 'One shelf', 'home'], 33: ['Find a Pilates studio nearby', 'Look one up', 'body'],
  38: ['Invite two people for coffee', 'Send one message', 'play'], 42: ['Run the portfolio review day', 'Write the brief', 'lead'],
};
// Every week has three ranked priorities, each in its own pillar. Where no second is written above, the second and
// third come from these single lines (the anchor is the only one with a smallest version of its own).
const ALSO = {
  body: ['Two strength sessions', 'Pilates and one long walk', 'Three sessions, any kind'], play: ['One day outside', 'Dinner with a friend', 'Pickleball on Saturday'],
  home: ['Clear one room', 'Ask two landlords about March', 'Fix the thing by the door'], lead: ['Run the design review', 'Write up the review notes', 'One honest one-to-one'],
  voice: ['One page of the essay', 'Send a draft to one reader', 'An hour of writing, phone away'], wealth: ['Money ritual on Sunday', 'Look at the move fund once', 'Cancel one thing unused'],
};
const ALSO_ORDER = ['body', 'play', 'home', 'lead', 'voice', 'wealth'];
const WDAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const HEAD_B = ['The rest can float today.', 'Everything else can wait.', 'Small moves count.', 'Keep the rest light.', 'Leave room for the tide.', 'The rest is optional.', 'Go gently.', 'Nothing else has to happen.'];

const SAVED = {
  lead: ['Asked the question nobody wanted to ask, kindly.', 'Gave the credit away and it felt good.', 'Cut the meeting to half. Nobody missed the rest.', 'Wrote the decision down so the team could stop guessing.', 'Let a junior designer run the crit. She was great.', 'Said "I don\'t know yet" in the room.', 'Ended the review early because we were done.', 'Turned a complaint into a proposal.', 'Protected the team\'s Friday afternoon.', 'Named the tradeoff out loud.', 'Had the hard conversation before it got harder.', 'Prepared the questions, not the answers.'],
  body: ['Lifted heavier than last month.', 'Short session, still counts.', 'Walked instead of the train.', 'Stretched before bed without thinking about it.', 'Pilates was hard in the good way.', 'Carried everything up in one trip.', 'Slept well after the lift.', 'Ten minutes in the hotel room.', 'Back felt strong on the hike.', 'Skin care is just part of the evening now.', 'Took the rest day on purpose.', 'New personal best on the deadlift.'],
  voice: ['Fifteen minutes before email.', 'Wrote the bad version first.', 'Cut the paragraph I loved.', 'Found the real opening on page three.', 'Read it aloud and fixed what tripped me.', 'Sent a rough draft to a reader.', 'Kept a note of the phrase from the crit.', 'Wrote on the train.', 'The outline finally has a spine.', 'Said the idea out loud and it held up.', 'Wrote past the stuck part.', 'Shared a small piece in public.'],
  wealth: ['Ritual done with coffee. On course.', 'On course. Closed the tab and moved on.', 'Drifting a little. Named it, moved one thing.', 'Paid the thing I had been avoiding.', 'Moved the move fund forward.', 'On course. Nothing to fix.', 'Checked the plan, not the news.', 'Said no to a want, yes to a plan.'],
  play: ['Laughed out loud at the coding night.', 'Said yes to the last-minute hike.', 'Pickleball until the light went.', 'Built a toy that does nothing useful.', 'Reached out first.', 'Long lunch with an old studio friend.', 'Tried the thing I was bad at.', 'Played outside before work.', 'Dinner ran late in the best way.', 'Made something silly and shared it.'],
  home: ['Ten-minute tidy, done.', 'The hall finally looks lived in.', 'Fresh flowers on the table.', 'Cleared the desk before the weekend.', 'One box sorted.', 'Fixed the wobbly shelf.', 'Cooked a real dinner on a Tuesday.', 'Opened the windows and let it air.', 'Labelled the moving boxes.', 'Found a spot for the prints.'],
};
const INK = ['Discernment is choosing what to leave out.', 'Taste is a practice, not a gift.', 'A crit is a kind of care.', 'Small days are where the work lives.', 'Good critique leaves the maker taller.', 'The essay knows more than the outline.', 'Restraint is a decision, made again each day.', 'Say the plain thing first.', 'Design is how a team agrees on what matters.', 'Writing is thinking you can return to.', 'The best feedback names what to keep.', 'Leave the reader room to arrive.', 'A body of work is a lot of small Tuesdays.', 'Quiet is not the same as small.'];
const WED = {
  lead: ['On course. The week has one clear priority.', 'Drifting. Too many meetings I didn\'t need.', 'On course. Delegated the thing I usually keep.', 'Drifting a little. Back to the one move.', 'On course. The team knows what we\'re not doing.'],
  body: ['On course. Monday happened.', 'Drifting. Sleep first, then the bar.', 'On course. Short sessions are holding.', 'Drifting a little. Swapping Thursday for a walk.', 'On course. Feeling strong.'],
  voice: ['Stuck on the opening. Wrote it badly on purpose.', 'On course. Fifteen minutes is enough.', 'Drifting. Email ate the mornings.', 'On course. The draft is talking back.', 'Drifting a little. Moving writing to the train.'],
  wealth: ['On course. Nothing to do midweek.', 'Drifting a little. One purchase to rethink.', 'On course. The plan is boring, which is good.'],
  play: ['Drifting. Haven\'t played all week. Booking Saturday.', 'On course. Already laughed twice.', 'On course. A plan with friends is set.', 'Drifting a little. Sending one message tonight.'],
  home: ['On course. Ten-minute tidies are enough.', 'Drifting. The table is a desk again.', 'On course. One move step done.', 'Drifting a little. Clearing the hall tonight.'],
};
// One answer per month to each pillar's monthly question (PRD), January to December
const MOON = {
  lead: ['The most energy came from the review I ran without slides.', 'Appetite: mentoring. Proving: the long deck nobody read.', 'Handing off onboarding came from appetite.', 'The talk pitch was appetite. The extra committee was proving.', 'Mentoring sessions felt like the job I want.', 'Saying no to the reorg group was the leader move.', 'The talk came from appetite, all of it.', 'Leading from a new city: less proving, more trusting.', 'The offsite plan came from appetite.', 'Asking for the scope in writing was appetite.', 'Proving crept back in November. Noticed it.', 'The year-end notes were for the team, not for me.'],
  body: ['Yes. Heavier deadlifts than December.', 'Mostly. February was tired, and that\'s fine.', 'Yes, even through the travel weeks.', 'Yes. My back stopped complaining.', 'More than last month. Pilates is helping.', 'Yes. Carried boxes all month without trouble.', 'Moving week was strength training.', 'Not quite. New city, new routine. Patient with it.', 'Yes. The new gym feels like mine.', 'Yes. Started a new program.', 'More than last month.', 'Yes. Strong, rested, ready.'],
  voice: ['The crit essays are starting to talk to each other.', 'Discernment is the thread through all of it.', 'Critique as care is out. People wrote back.', 'The talk outline is a body of work in miniature.', 'The retreat essay found its readers.', 'Small days still count is becoming a theme.', 'The talk turned into a series of notes.', 'Moving, in words: a new strand.', 'The newsletter is the shape it all fits in.', 'Issues are coming out. That is the body of work.', 'Small days still count is out.', 'Twelve months of notes add up to a book outline.'],
  wealth: ['It made the trip to see family easy to say yes to.', 'Calm about the move fund.', 'Travel without money worry.', 'It made saying no to a job distraction possible.', 'The lease felt affordable, not scary.', 'Movers, booked without stress.', 'The move happened without a money panic.', 'A desk by the window.', 'Quiet. Which is the point.', 'Room to say yes to the conference.', 'A generous holiday, on course.', 'A calm year, mostly by not looking too often.'],
  play: ['Energy came from the climbing gym and the coding night.', 'A coastal hike with old studio friends.', 'Museum late nights. More of those.', 'Climbing again, and a tiny weather toy.', 'Bike rides along the bay.', 'Pottery was a surprise favorite.', 'Kayaking, and fireworks from the hill.', 'Walking the new neighborhood counts as play.', 'Found a pickup game. Regulars now.', 'Pickleball league nights.', 'The dinner I hosted.', 'Holiday lights and a coding jam.'],
  home: ['An ordinary Tuesday there: walk to coffee, light in the kitchen, a desk by a window.', 'A kitchen I want to cook in.', 'Seeing the neighborhoods made it real.', 'A short walk to the water.', 'Signing the lease. A real address.', 'Fewer boxes than I feared.', 'Pack the books last was the right call.', 'The kitchen unpacked first. It already feels like home.', 'The prints are up. It feels lived in.', 'Neighbors who wave.', 'A desk by the window, finally.', 'Here feels like here now.'],
};
const NEXT = {
  lead: ['Block an hour Friday to write up the review notes for the team.', 'Ask for a mentor outside my org.', 'Share the rewritten principles.', 'Write the handoff doc.', 'Book the first mentoring session.', 'Decline one meeting this week.', 'Write the offsite agenda.', 'Write the scope ask.'],
  body: ['Pack the gym bag on Wednesday night.', 'Book Saturday Pilates.', 'Put the shoes by the door.', 'Find the gym near the new place.', 'Do day one of the new program.', 'Stretch before bed.'],
  voice: ['Send the draft to one reader.', 'Write the opening of the critique essay.', 'Outline the talk in three parts.', 'Read the essay aloud once.', 'Draft the newsletter subject line.', 'Finish the essay about moving.'],
  wealth: ['Look at the move fund on Sunday, then close the tab.', 'Open the money page on Sunday.', 'Check the plan, not the news.', 'Set up the new-city budget page.'],
  play: ['Book the court for Saturday.', 'Send one message to plan a hike.', 'Open the coding sketch.', 'Look up a weekly game nearby.', 'Pick a date for the dinner.'],
  home: ['Ask friends in the Bay Area what they love about their neighborhoods.', 'Get quotes from movers.', 'Sort one box from storage.', 'Pack one shelf.', 'Unpack one kitchen drawer.', 'Pick the print for the hall.'],
};
const MOVES = [['2027-01-19', 'Ran the design review without slides'], ['2027-02-03', 'Asked for a mentor outside my org'], ['2027-02-17', 'Shared the rewritten team principles'], ['2027-03-03', 'Handed the onboarding project to a new lead'], ['2027-04-07', 'Pitched the Discernment talk to the conference'], ['2027-04-21', 'Asked for the platform scope'], ['2027-05-12', 'Started mentoring sessions for new designers'], ['2027-06-09', 'Said no to the reorg working group'], ['2027-07-14', 'Gave the Discernment talk'], ['2027-08-18', 'Set up the team rhythm from the new city'], ['2027-09-15', 'Led the fall planning offsite'], ['2027-10-06', 'Asked for the bigger scope, in writing'], ['2027-11-03', 'Made the case for a designer\'s promotion'], ['2027-12-01', 'Wrote the year-end team notes']];
const OUTINGS = [['2027-01-16', 'Pickleball at the park'], ['2027-01-30', 'Creative coding night'], ['2027-02-13', 'Coastal hike'], ['2027-02-27', 'Pickleball doubles'], ['2027-03-13', 'Museum late night'], ['2027-04-03', 'Climbing gym'], ['2027-04-17', 'Built a tiny weather toy'], ['2027-05-01', 'Bike ride along the bay'], ['2027-05-22', 'Pickleball'], ['2027-06-05', 'Pottery drop-in'], ['2027-06-19', 'Creative coding night'], ['2027-07-03', 'Fireworks from the hill'], ['2027-07-17', 'Kayaking'], ['2027-08-21', 'Walked the new neighborhood'], ['2027-09-04', 'Found a pickup game'], ['2027-09-18', 'Built a generative poster'], ['2027-10-02', 'Hike in the hills'], ['2027-10-23', 'Pickleball league night'], ['2027-11-06', 'Coding jam'], ['2027-11-20', 'Hosted a small dinner'], ['2027-12-11', 'Holiday lights walk']];
const STAGES = [
  ['Retreat essay', [['2026-12-02', 'Draft'], ['2027-01-05', 'Edit'], ['2027-05-28', 'Out']]],
  ['Critique as care', [['2026-12-10', 'Seed'], ['2027-01-02', 'Draft'], ['2027-03-08', 'Edit'], ['2027-04-20', 'Out']]],
  ['Small days still count', [['2026-12-20', 'Seed'], ['2027-06-14', 'Draft'], ['2027-09-27', 'Edit'], ['2027-11-08', 'Out']]],
  ['Discernment talk outline', [['2027-01-03', 'Seed'], ['2027-02-08', 'Draft'], ['2027-05-03', 'Edit'], ['2027-07-12', 'Out']]],
  ['Moving, in words', [['2027-08-23', 'Seed'], ['2027-09-06', 'Draft'], ['2027-11-15', 'Edit']]],
  ['Discernment newsletter', [['2027-09-13', 'Seed'], ['2027-10-04', 'Draft'], ['2027-10-11', 'Out']]],
];
const STEPS = [
  ['Pick the move window', [['2026-12-01', 'Now'], ['2027-01-02', 'Done']]],
  ['Shortlist neighborhoods', [['2027-01-02', 'Now'], ['2027-02-20', 'Done']]],
  ['Visit in March', [['2027-01-02', 'Next'], ['2027-02-20', 'Now'], ['2027-03-28', 'Done']]],
  ['Sort the storage unit', [['2027-01-02', 'Later'], ['2027-05-17', 'Now'], ['2027-06-20', 'Done']]],
  ['Book movers', [['2027-01-02', 'Later'], ['2027-06-14', 'Now'], ['2027-06-25', 'Done']]],
  ['Sign the lease', [['2027-03-28', 'Next'], ['2027-05-10', 'Now'], ['2027-05-24', 'Done']]],
  ['Pack the studio', [['2027-06-20', 'Next'], ['2027-07-12', 'Now'], ['2027-07-28', 'Done']]],
  ['Move', [['2027-07-28', 'Now'], ['2027-08-02', 'Done']]],
  ['Unpack the kitchen', [['2027-08-02', 'Now'], ['2027-08-09', 'Done']]],
  ['Hang the prints', [['2027-08-09', 'Now'], ['2027-09-12', 'Done']]],
];
const COMPASS = {
  lead: [['2027-01-01', "Lead the way I'd want to be led: clear, unhurried, generous with credit."], ['2027-10-31', 'Lead with fewer rooms and clearer asks.']],
  body: [['2027-01-01', 'Trust my body more each month. Strength first, and the rest follows.']],
  voice: [['2027-01-01', 'Turn Designing Discernment into a body of work people can find.'], ['2027-07-25', 'Turn Designing Discernment into a newsletter people look forward to.']],
  wealth: [['2027-01-01', 'Money that runs quietly, so it never runs my week.']],
  play: [['2027-01-01', 'Play outside and build silly things with people I like.']],
  home: [['2027-01-01', 'Live here fully while the Bay Area move takes shape for summer.'], ['2027-08-29', 'Make the new place feel like mine by fall.']],
};

// December 2026 to January 6, 2027, written by hand. [date, pillar, kind, text, extra]
const HAND = [
  ['2026-11-29', 'lead', 'fullmoon', 'The most energy came from the crit I ran without slides.'], ['2026-11-29', 'body', 'fullmoon', 'More than last month. My back stopped complaining.'], ['2026-11-29', 'wealth', 'saved', 'Drifting a little. Named it, moved one thing, done.'],
  ['2026-12-02', 'voice', 'ink', 'Discernment is choosing what to leave out.'],
  ['2026-12-09', 'lead', 'saved', 'Wrote the team principles draft before anyone asked.'],
  ['2026-12-12', 'play', 'saved', 'Said yes to the last-minute hike.'],
  ['2026-12-14', 'body', 'saved', 'Skin care is just part of the evening now.'],
  ['2026-12-16', 'lead', 'wednesday', "Drifting. Too many meetings I didn't need to be in."], ['2026-12-16', 'voice', 'wednesday', 'Stuck on the opening. Wrote it badly on purpose.'],
  ['2026-12-19', 'play', 'outing', 'Holiday market walk'],
  ['2026-12-20', 'wealth', 'saved', 'Ritual done with coffee. On course.'],
  ['2026-12-27', 'lead', 'fullmoon', 'Appetite: mentoring the new designers. Proving: the late-night deck.'], ['2026-12-27', 'body', 'fullmoon', 'Yes. I carried the tree up the stairs on my own.'], ['2026-12-27', 'voice', 'fullmoon', 'The crit essays are starting to talk to each other.'],
  ['2026-12-27', 'wealth', 'fullmoon', 'It made the trip to see family easy to say yes to.'], ['2026-12-27', 'play', 'fullmoon', 'Energy came from the climbing gym and the coding night.'], ['2026-12-27', 'home', 'fullmoon', 'An ordinary Tuesday there: walk to coffee, light in the kitchen, a desk by a window.'],
  ['2026-12-29', 'play', 'outing', 'Climbing gym'],
  ['2026-12-30', 'body', 'wednesday', 'Holiday week. Ten-minute sessions still counted.'], ['2026-12-30', 'play', 'wednesday', 'Reached out to an old studio friend. Felt lighter all day.'], ['2026-12-30', 'home', 'wednesday', 'On course. Ten-minute tidies are enough.'],
  ['2027-01-02', 'play', 'saved', 'Built a tiny generative tide pool sketch. Laughed out loud.'], ['2027-01-02', 'play', 'outing', 'Generative tide pool sketch'],
  ['2027-01-03', 'voice', 'saved', 'Fifteen minutes on Designing Discernment before email.'],
  ['2027-01-03', 'lead', 'next', 'Block an hour Friday to write up the review notes for the team.'], ['2027-01-03', 'body', 'next', 'Pack the gym bag on Wednesday night.'], ['2027-01-03', 'voice', 'next', 'Send the draft to one reader.'],
  ['2027-01-03', 'wealth', 'next', 'Look at the move fund on Sunday, then close the tab.'], ['2027-01-03', 'play', 'next', 'Book the court for Saturday.'], ['2027-01-03', 'home', 'next', 'Ask friends in the Bay Area what they love about their neighborhoods.'],
  ['2027-01-04', 'lead', 'saved', 'Said no to the extra steering group. It felt like leading.'], ['2027-01-04', 'body', 'saved', 'Heavier deadlifts than December. Slept like a stone.'],
  ['2027-01-04', 'body', 'workout', 'Lower body strength', 'reset'], ['2027-01-07', 'body', 'workout', 'Upper body and carries', 'reset'], ['2027-01-09', 'body', 'workout', 'Reformer Pilates', 'reset'],
  ['2027-01-05', 'lead', 'move', 'Asked to run the January design review'],
  ['2027-01-05', 'voice', 'ink', "The essay's real subject is taste as a practice, not a gift."],
  ['2027-01-05', 'home', 'saved', 'The hall finally looks like someone lives here.'],
  ['2027-01-06', 'lead', 'wednesday', 'On course. The review went well because I prepared the questions, not the answers.'],
];
// tends written by hand, so January 6 shows the reference states
const HAND_TENDS = [['2026-12-20', 'wealth'], ['2026-12-27', 'wealth'], ['2026-12-29', 'play'], ['2026-12-30', 'body'], ['2026-12-31', 'home'], ['2027-01-02', 'play'], ['2027-01-03', 'voice'], ['2027-01-04', 'lead'], ['2027-01-04', 'body'], ['2027-01-05', 'voice'], ['2027-01-05', 'home'], ['2027-01-05', 'lead'], ['2027-01-06', 'lead'], ['2027-01-06', 'play']];
// "This week" for the first week, by hand; later weeks are put into words from what was tended
const WEEK1 = { lead: 'Asked to run the design review on Tuesday. That was the deliberate move.', body: 'Strength on Monday and Thursday. Reformer Pilates on Saturday.', voice: 'Moved the retreat essay from draft to edit.', wealth: 'Money ritual is due on Sunday.', play: 'Pickleball on Saturday morning. A dinner plan for Friday.', home: 'Shortlisted neighborhoods for the move. Hung the prints in the hall.' };

export function sampleYear() {
  const r = RNG(2027), E = [], days = {}, weeks = {};
  const add = (d, p, k, t, x) => { const e = { d, p, k }; if (t != null) e.t = t; if (x != null) e.x = x; E.push(e); };
  for (const [d, p] of HAND_TENDS) add(d, p, 'tend');
  for (const h of HAND) add(...h);
  for (const p in COMPASS) for (const [d, t] of COMPASS[p]) add(d, p, 'compass', t);
  for (const [d, t] of MOVES) add(d, 'lead', 'move', t);
  for (const [d, t] of OUTINGS) add(d, 'play', 'outing', t);
  for (const [t, hist] of STAGES) for (const [d, s] of hist) add(d, 'voice', 'stage', t, s);
  for (const [t, hist] of STEPS) for (const [d, s] of hist) add(d, 'home', 'step', t, s);

  // weeks: anchors and headlines from Monday, January 4
  for (let w = 0; w < 52; w++) {
    const mon = new Date(2027, 0, 4 + w * 7), A = ANCHORS[w];
    const day = n => new Date(2027, 0, 4 + w * 7 + n), first = { t: A[0], s: A[1], p: PKEY[ANCHOR_P[w]] };
    // each week is set at the Sunday refresh before it
    const wk = weeks[iso(mon)] = { h: [A[2], HEAD_B[w % HEAD_B.length]], dropped: iso(day(-1)) + 'T10:30', anchors: [first] };
    if (w === 0) {
      wk.notes = { ...WEEK1 };
      first.log = [['2027-01-05', 'Drafted Tuesday. Edit and publish left.'], ['2027-01-08', 'Edited Friday. One read-through left.']]; first.done = '2027-01-09';
    } else {
      if (r() < .72) first.done = iso(day(2 + Math.floor(r() * 4)));
      const a = w % 2, b = 2 + (w % 2); first.log = [[iso(day(a)), `Started ${WDAY[day(a).getDay()]}. More to do.`]];
      if (!first.done || first.done > iso(day(b))) first.log.push([iso(day(b)), `Most of it done ${WDAY[day(b).getDay()]}. One push left.`]);
    }
    if (SECOND[w]) {
      const [t, s, p2] = SECOND[w], second = { t, s, p: p2 }; wk.anchors.push(second);
      if (w === 0) second.log = [['2027-01-07', 'Outline redone Thursday. Examples next.']];
      else { second.log = [[iso(day(2)), `Started ${WDAY[day(2).getDay()]}. More to do.`]]; if (w % 3) second.done = iso(day(4 + (w % 2))); }
    }
    for (let n = 0; wk.anchors.length < 3 && n < 6; n++) {
      const p = ALSO_ORDER[(w + n) % 6]; if (wk.anchors.some(a => a.p === p)) continue;
      const also = { t: ALSO[p][w % 3], p }; if (w === 0 ? p === 'body' : (w + n) % 3) also.done = w === 0 ? '2027-01-09' : iso(day(3 + ((w + n) % 3)));
      wk.anchors.push(also);
    }
  }
  const idx = { saved: {}, wed: {}, next: {} }, pick = (pool, key, p) => { const i = idx[key][p] = (idx[key][p] ?? Math.floor(r() * pool.length)) + 1; return pool[i % pool.length]; };
  const travel = d => d >= '2027-03-15' && d <= '2027-03-28', moving = d => d >= '2027-07-26' && d <= '2027-08-08', quiet = d => d >= '2027-10-11' && d <= '2027-10-17';
  const lastSun = m => { const d = new Date(2027, m + 1, 0); d.setDate(d.getDate() - d.getDay()); return iso(d); };
  let lastNext = '2027-01-03';
  for (let d = new Date(2027, 0, 7); d.getFullYear() === 2027; d.setDate(d.getDate() + 1)) {
    const s = iso(d), dow = d.getDay(), m = d.getMonth(), k = travel(s) ? .35 : moving(s) ? .4 : quiet(s) ? .15 : 1;
    // tide: mostly mid, some full days, some small ones
    const tr = r(); if (tr < .13) days[s] = { tide: 0 }; else if (tr > .85) days[s] = { tide: 2 };
    // the weekly-reset plan: strength Monday and Thursday, Pilates Saturday (a new program from September)
    const fall = s >= '2027-09-06';
    if (!travel(s) && !moving(s)) { if (dow === 1) add(s, 'body', 'workout', fall ? 'Full body A' : 'Lower body strength', 'reset'); if (dow === 4) add(s, 'body', 'workout', fall ? 'Full body B' : 'Upper body and carries', 'reset'); if (dow === 6) add(s, 'body', 'workout', 'Reformer Pilates', 'reset'); }
    const P = {
      lead: dow >= 1 && dow <= 5 ? .38 : .04,
      body: (dow === 1 || dow === 4 || dow === 6) ? .88 : .06,
      voice: .28,
      wealth: dow === 0 ? .85 : 0,
      play: dow === 6 ? .75 : dow === 5 ? .25 : .06,
      home: (m >= 5 && m <= 7) ? .5 : .22,
    };
    if (moving(s)) P.home = .95;
    for (const p in P) {
      if (r() < P[p] * (p === 'home' && moving(s) ? 1 : k)) {
        add(s, p, 'tend');
        if (p === 'voice' && r() < .35) add(s, p, 'ink', INK[Math.floor(r() * INK.length)]);
        else if (r() < .2) add(s, p, 'saved', pick(SAVED[p], 'saved', p));
      }
    }
    if (dow === 3) { const a = Object.keys(WED), p1 = a[Math.floor(r() * 6)], p2 = a[Math.floor(r() * 6)]; add(s, p1, 'wednesday', pick(WED[p1], 'wed', p1)); if (p2 !== p1 && r() < .6) add(s, p2, 'wednesday', pick(WED[p2], 'wed', p2)); }
    if (s === lastSun(m)) for (const p in MOON) add(s, p, 'fullmoon', MOON[p][m]);
    if (dow === 0 && (d - new Date(lastNext)) / 864e5 >= 13) { lastNext = s; for (const p in NEXT) { const t = NEXT[p][Math.floor(m * NEXT[p].length / 12)]; if (t !== idx.next[p] && t !== NEXT[p][0]) { idx.next[p] = t; add(s, p, 'next', t); } } }
  }
  // a few things that tended two pillars at once, so the connections have something real behind them (all after January 6)
  for (const [d, t, ps, g] of SHARED) for (const p of ps) E.push({ d, p, k: 'act', a: 'free', t, x: g });
  // weeks where something was left out on purpose, and how much room there was
  for (const [w, rest, capacity] of RESTS) if (weeks[w]) weeks[w].sunday = { ...(weeks[w].sunday || {}), rest, capacity };
  E.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
  return { app: 'tidepool', version: 1, sample: true, plan: SAMPLE_PLAN, ahead: SAMPLE_AHEAD, reviews: SAMPLE_REVIEWS, entries: E, days, weeks };
}

// An invented plan for the six pillars, so the demo's pillar views and check-in have something to show.
// It is sample content: none of it is Beth's own plan, which lives only in her private pool.
const SAMPLE_PLAN = {
  lead: { compass: 'By December, lead with a steadier hand: fewer decks, clearer calls, and two people growing into bigger work.', boundary: 'Say the hard thing once, kindly. Do not carry what belongs to someone else.',
    evidence: ['Two people on the team running reviews without me', 'Decisions written down, not re-argued', 'One talk given outside the company'], weekly: [{ t: 'One deliberate leadership move', n: 1 }], monthly: ['Look back at the moves made'],
    touches: [{ t: 'Made a deliberate move', r: 0 }, { t: 'Mentored someone' }, { t: 'Asked for what I need' }], milestones: [{ t: 'Ran the planning offsite', d: '2027-04-22' }, { t: 'Leadership case study shared' }] },
  body: { compass: 'By December, feel strong enough for a full day outside without thinking about it.', boundary: 'Adjust for pain and sleep. A missed extra is not a miss.',
    evidence: ['Carrying the groceries up in one trip', 'A long hike that feels easy', 'Back feels fine after a desk day'], weekly: [{ t: 'Strength sessions', n: 2 }, { t: 'Pilates', n: 1 }], stretch: ['A third strength session', 'A long run with Rue'],
    touches: [{ t: 'Strength session', r: 0 }, { t: 'Pilates', r: 1 }, { t: 'Run with Rue' }, { t: 'Planned recovery' }], milestones: [{ t: 'First pull-up', d: '2027-05-11' }] },
  voice: { compass: 'Turn Designing Discernment into a body of work people can find.', boundary: 'Research has to end in a claim worth publishing.',
    evidence: ['An essay most months', 'Readers who write back', 'One invitation that came from the writing'], weekly: [{ t: 'One writing block', n: 1 }], monthly: ['One public piece, most months'],
    touches: [{ t: '15 minutes writing', r: 0 }, { t: 'Moved an idea forward' }, { t: 'Published something' }], milestones: [{ t: 'The retreat essay published', d: '2027-02-09' }, { t: 'Tenth essay' }] },
  wealth: { compass: 'By December, know where the money goes and have a move fund that makes the next step a choice.', boundary: 'No balances on screen. A little spontaneous spending is part of the plan.',
    evidence: ['The move fund has its own account', 'A monthly look that takes fifteen minutes', 'No surprise bills'], weekly: [{ t: 'One fifteen-minute money look', n: 1 }], monthly: ['Review the plan, not the news'],
    touches: [{ t: 'Money ritual', r: 0 }, { t: 'Looked at spending' }], milestones: [{ t: 'Move fund opened', d: '2027-01-19' }] },
  play: { compass: 'By December, have people to laugh with most weeks and something silly on the go.', boundary: 'Play does not need to be useful. Not every hobby is a project.',
    evidence: ['Friends who call first', 'A standing game or class', 'Something made for no reason'], weekly: [{ t: 'Feel connected or absorbed in play', n: 1 }],
    touches: [{ t: 'Time outside with someone', r: 0 }, { t: 'Built something silly', r: 0 }, { t: 'Pilates with a friend', r: 0 }], milestones: [{ t: 'Hosted a dinner', d: '2027-03-06' }] },
  home: { compass: 'Live here fully while the Bay Area move takes shape for summer.', boundary: 'Finishes and views can give. Everyday ease cannot.',
    evidence: ['A short list of neighborhoods', 'The storage unit sorted', 'A room that feels finished'], weekly: [{ t: 'One concrete step toward the move', n: 1 }], phase: 'Before the move',
    touches: [{ t: 'One move step', r: 0 }, { t: 'Tidied one space' }, { t: 'Cooked at home' }], milestones: [{ t: 'Picked the move window', d: '2027-05-28' }, { t: 'Visit in March' }] },
};

// Everything below is invented for the demo. The figures are round, made-up numbers and belong to no one.
const SHARED = [
  ['2027-02-13', 'Climbing with friends', ['body', 'play'], 'g:demo1'], ['2027-03-06', 'Wrote up what the offsite taught me', ['lead', 'voice'], 'g:demo2'],
  ['2027-04-17', 'Walked a neighborhood and priced it', ['home', 'wealth'], 'g:demo3'], ['2027-05-08', 'Pilates with a friend', ['body', 'play'], 'g:demo4'],
  ['2027-05-22', 'Paddle with people from the new street', ['play', 'home'], 'g:demo5'], ['2027-06-05', 'Talked through the role and where it is based', ['lead', 'home'], 'g:demo6'],
];
const RESTS = [['2027-02-15', ['wealth'], 'low'], ['2027-03-15', ['voice', 'lead'], 'low'], ['2027-03-22', ['voice'], 'low'], ['2027-05-17', ['wealth'], 'usual'], ['2027-06-14', ['lead'], 'more']];
const SAMPLE_AHEAD = {
  items: [
    { id: 'd1', kind: 'date', p: 'lead', t: 'Second conversation about the design lead role', d: '2027-06-24', dep: 'The portfolio walk-through' },
    { id: 'd2', kind: 'date', p: 'voice', t: 'Publish the essay on small decisions', d: '2027-06-29' },
    { id: 'd3', kind: 'date', p: 'voice', t: 'First paid workshop, a trial run', dep: 'Three people saying yes' },
    { id: 'd4', kind: 'date', p: 'home', t: 'Choose between the two neighborhoods', d: '2027-07-10', dep: 'One more weekend visit', ps: ['wealth'] },
    { id: 'd5', kind: 'date', p: 'home', t: 'Give notice on the lease', d: '2027-07-31', dep: 'Choosing the neighborhood' },
    { id: 'd6', kind: 'date', p: 'play', t: 'Camping weekend with the climbing group', d: '2027-07-17', ps: ['body'] },
    { id: 'f1', kind: 'fund', p: 'wealth', t: 'Move fund', target: 9000, have: 5400, per: 600, asof: '2027-06-01' },
    { id: 'f2', kind: 'fund', p: 'wealth', t: 'Rainy-day reserve', target: 15000, have: 12000, per: 500, asof: '2027-06-01' },
    { id: 's1', kind: 'scenario', p: 'home', t: 'A month in the new place', asof: '2027-06-01', lines: [{ t: 'Take-home pay', n: 6000, kind: 'in' }, { t: 'Rent', n: 2400, kind: 'out' }, { t: 'Everything else', n: 2200, kind: 'out' }, { t: 'Set aside', n: 1100, kind: 'out' }, { t: 'Bonus, if it comes', n: 800, kind: 'maybe' }] },
  ],
  links: [
    { id: 'l1', a: 'wealth', b: 'home', t: 'What the move costs, and what it leaves for saving.' },
    { id: 'l2', a: 'lead', b: 'voice', t: 'What I notice at work turns into what I write.' },
    { id: 'l3', a: 'body', b: 'play', t: 'Classes and climbing are where I see people.' },
  ],
};
const SAMPLE_REVIEWS = {
  '2027-01': { d: '2027-01-31', answers: { changed: 'I started writing before work instead of after.', proud: 'The retreat draft is done.', more: 'Money. I keep closing the tab.' }, pillars: { voice: 'One finished draft, and I like it.', body: 'Two sessions most weeks. Stronger on stairs.' } },
  '2027-02': { d: '2027-02-28', answers: { changed: 'The essay went out and two people wrote back.', way: 'Evenings disappeared into work twice.', capacity: 'Three priorities is one too many in a travel week.' }, pillars: { wealth: 'Opened the move fund. It felt smaller than I feared.', play: 'Climbing on Saturdays is the best part of the week.' } },
  '2027-03': { d: '2027-03-31', answers: { changed: 'Two weeks on the road, and I logged almost nothing.', proud: 'I rested on purpose and did not call it failing.', stop: 'Turning every hobby into a plan.' }, pillars: { home: 'Seeing the neighborhoods made it real.', lead: 'Hosting the dinner reminded me I like gathering people.' } },
  '2027-04': { d: '2027-04-30', answers: { changed: 'The offsite went well and I ran it my way.', compass: 'I said the hard thing once, kindly.', more: 'Writing. It slipped behind the offsite.' }, pillars: { lead: 'People left with decisions, not slides.' } },
  '2027-05': { d: '2027-05-31', answers: { changed: 'We picked a window for the move.', proud: 'First pull-up.', way: 'Nothing much. A steady month.' }, pillars: { body: 'A pull-up. I did not expect to care this much.', home: 'A date on the calendar changes everything.' } },
};
