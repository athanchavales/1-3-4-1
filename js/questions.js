// Barnet Nightingales FC — 1-3-4-1 player evaluation (the Quiz tab)
// 20 questions taken from the role cards: 5 per phase of play.
// To change a question, edit the text below. "answer" is the correct option
// exactly as written in "options". "why" is shown after the player answers.

const QUIZ_QUESTIONS = [
  // ---------- DEFENDING ----------
  {
    phase: "Defending",
    role: "LM / RM",
    q: "We are under pressure. What do the wide midfielders (LM and RM) do?",
    options: [
      "Drop back to make a back five",
      "Stay high and wait for a counter-attack",
      "Move into the middle of the pitch",
      "Go up front with the striker"
    ],
    answer: "Drop back to make a back five",
    why: "When we are under pressure, the wide midfielders drop in beside the back three so we defend with five."
  },
  {
    phase: "Defending",
    role: "LCB / RCB",
    q: "You are a centre-back and an attacker is running at you. Where do you show them?",
    options: [
      "Down the line, away from goal",
      "Inside, towards the middle of the pitch",
      "Straight towards our goal",
      "It doesn't matter — just dive in"
    ],
    answer: "Down the line, away from goal",
    why: "Stay goal-side and show attackers down the line. Out wide they are further from goal and easier to stop."
  },
  {
    phase: "Defending",
    role: "CB",
    q: "What is the centre-back's main defending job?",
    options: [
      "Protect the middle of the box and mark the striker",
      "Press the opposition goalkeeper",
      "Take all of the team's throw-ins",
      "Run forward to support every attack"
    ],
    answer: "Protect the middle of the box and mark the striker",
    why: "The CB guards the middle of the box, marks their striker and covers behind the other two centre-backs."
  },
  {
    phase: "Defending",
    role: "ST",
    q: "When the other team has the ball, who is our FIRST defender?",
    options: ["The striker", "The goalkeeper", "The centre-back", "The left midfielder"],
    answer: "The striker",
    why: "The striker is our first defender — slowing their attack and blocking the pass into their midfield."
  },
  {
    phase: "Defending",
    role: "GK",
    q: "Goalkeeper: a hard shot is coming and you can't catch it. What do you do?",
    options: [
      "Punch or parry it wide, never across goal",
      "Push it back into the middle of the box",
      "Let it go and hope it misses",
      "Turn your back to the ball"
    ],
    answer: "Punch or parry it wide, never across goal",
    why: "Catch it if you can. If not, punch or parry it away from danger — out wide, never across the goal."
  },

  // ---------- ATTACKING ----------
  {
    phase: "Attacking",
    role: "LCM",
    q: "The RCM runs forward to join the attack. What does the LCM do?",
    options: [
      "Stay back for balance",
      "Run forward as well",
      "Go and play on the left wing",
      "Swap places with the goalkeeper"
    ],
    answer: "Stay back for balance",
    why: "One goes, one stays. If the RCM goes forward, the LCM holds so we can't be caught on the counter."
  },
  {
    phase: "Attacking",
    role: "LM",
    q: "The ball is out on the RIGHT wing and about to be crossed. Where should the LM arrive?",
    options: ["At the back post", "At the near post", "Back on the halfway line", "Next to the goalkeeper"],
    answer: "At the back post",
    why: "When the ball is on the other side, the wide midfielder arrives at the back post to finish the cross."
  },
  {
    phase: "Attacking",
    role: "LCB / RCB",
    q: "When can the LCB overlap and join the attack down the left?",
    options: [
      "Only when the CB and RCB are covering",
      "Any time they want to",
      "Never — defenders never attack",
      "Only in the last minute of the game"
    ],
    answer: "Only when the CB and RCB are covering",
    why: "An outside centre-back can overlap, but only when the other two are covering behind."
  },
  {
    phase: "Attacking",
    role: "ST",
    q: "Striker: the ball goes out wide to a winger. Where do you attack?",
    options: ["The near post", "The corner flag", "Our own half", "Behind the goal"],
    answer: "The near post",
    why: "When the ball goes wide, the striker attacks the near post to meet the cross."
  },
  {
    phase: "Attacking",
    role: "GK",
    q: "Goalkeeper: you have just caught the ball. What is the best thing to do next?",
    options: [
      "Look forward and start the attack fast",
      "Hold it for as long as possible",
      "Kick it out of play",
      "Wait for the referee to tell you"
    ],
    answer: "Look forward and start the attack fast",
    why: "After a save, get up, look forward and roll or throw to a free player — look for the far-side wide midfielder first."
  },

  // ---------- BUILD-UP ----------
  {
    phase: "Build-up",
    role: "LCB / RCB",
    q: "The goalkeeper has the ball. Where do the LCB and RCB go?",
    options: [
      "Split wide towards the touchlines",
      "Stand right next to the goalkeeper",
      "Run up front",
      "Stand behind the goal"
    ],
    answer: "Split wide towards the touchlines",
    why: "Splitting wide makes the pitch big and gives the goalkeeper easy passes."
  },
  {
    phase: "Build-up",
    role: "LM / RM",
    q: "Why do the wide midfielders hold their width on the touchline in build-up?",
    options: [
      "To give an easy pass and stretch the pitch",
      "So they don't have to run",
      "To keep away from the ball",
      "Because the coach can see them better"
    ],
    answer: "To give an easy pass and stretch the pitch",
    why: "Width gives the centre-back an easy pass and stretches the other team, making space in the middle."
  },
  {
    phase: "Build-up",
    role: "LCM / RCM",
    q: "Midfielder: what should you do BEFORE the ball arrives?",
    options: [
      "Scan over your shoulder so you know your next pass",
      "Stand still and wait",
      "Look at the ball only",
      "Shout for the ball as loud as possible"
    ],
    answer: "Scan over your shoulder so you know your next pass",
    why: "Scan before you receive — then you can play with one or two touches and keep the ball moving."
  },
  {
    phase: "Build-up",
    role: "GK",
    q: "The other team is pressing us high. What should the goalkeeper do with the ball?",
    options: [
      "Go longer into a midfielder or the striker",
      "Always pass short to the nearest defender",
      "Dribble past their striker",
      "Kick it out for a throw-in"
    ],
    answer: "Go longer into a midfielder or the striker",
    why: "Play short when they don't press. When they press high, go longer, over the press."
  },
  {
    phase: "Build-up",
    role: "ST",
    q: "Striker: you receive the ball with your back to goal. What is your job?",
    options: [
      "Hold it up and bring your teammates into play",
      "Always turn and shoot straight away",
      "Pass it back to the goalkeeper",
      "Kick it as far as you can"
    ],
    answer: "Hold it up and bring your teammates into play",
    why: "Hold the ball up, protect it, and bring the midfielders into the game."
  },

  // ---------- PRESSING ----------
  {
    phase: "Pressing",
    role: "Team",
    q: "Which of these is a PRESSING TRIGGER — the moment we all press together?",
    options: ["A back pass", "We win a corner", "Our goalkeeper has the ball", "Half-time"],
    answer: "A back pass",
    why: "Our pressing triggers: a back pass, a bad touch, a square pass, or a player facing their own goal."
  },
  {
    phase: "Pressing",
    role: "Team",
    q: "We have just lost the ball. How quickly do we try to win it back?",
    options: ["Within 5 seconds", "Within 1 minute", "At half-time", "We don't — we wait for them to lose it"],
    answer: "Within 5 seconds",
    why: "Press together on a trigger and try to win it back within 5 seconds."
  },
  {
    phase: "Pressing",
    role: "ST",
    q: "Striker: how should you run when you start the press?",
    options: [
      "Curve your run to force the ball one way",
      "Run straight at the ball as fast as you can",
      "Walk slowly towards the ball",
      "Stand still and point"
    ],
    answer: "Curve your run to force the ball one way",
    why: "A curved run blocks one pass and forces the ball where our team can win it. And check the team is coming with you!"
  },
  {
    phase: "Pressing",
    role: "CB",
    q: "Who decides how high our defensive line is?",
    options: ["The centre-back (CB)", "The striker", "The right midfielder", "The other team's coach"],
    answer: "The centre-back (CB)",
    why: "The CB sets the height of the line and calls it loud: \"Up!\", \"Hold!\", \"Drop!\""
  },
  {
    phase: "Pressing",
    role: "LCB / CB / RCB",
    q: "When we press high, how does the back three move?",
    options: [
      "Step up together as one line",
      "One player steps up alone",
      "They all run back to the goal line",
      "They stand still and watch"
    ],
    answer: "Step up together as one line",
    why: "Three as one line. If one steps, all step — and squeeze up behind the midfield to keep the team compact."
  }
];

const QUIZ_PHASES = ["Defending", "Attacking", "Build-up", "Pressing"];
