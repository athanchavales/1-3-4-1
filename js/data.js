// Barnet Nightingales FC — 1-3-4-1 coaching system
// TEAM CONTENT: positions, sessions, rules, principles, shapes, arrows and transitions.
// Edit the words here; app.js draws them on the page.

// ════════════════════════════════════════════════════════ DATA
// The 1-3-4-1 counts the goalkeeper: 1 GK · 3 defenders · 4 midfielders · 1 striker.
// In possession we play the 1-3-4-1. Under pressure out of possession, the wide
// midfielders drop in beside the back three to make a back five (1-5-2-1).

const PHASES = {
  defend:{label:'Defending', icon:'🛡️', sub:'They have the ball — protect our goal', color:'#f87171', bg:'rgba(239,68,68,.15)'},
  attack:{label:'Attacking', icon:'⚡', sub:'We have the ball in their half — create and score', color:'#4ade80', bg:'rgba(255,230,0,.15)'},
  build: {label:'Build-up',  icon:'🧱', sub:'We have the ball at the back — play through the thirds', color:'#60a5fa', bg:'rgba(96,165,250,.15)'},
  press: {label:'Pressing',  icon:'🎯', sub:'We just lost it — win it back fast', color:'#fbbf24', bg:'rgba(251,191,36,.15)'}
};

const POSITIONS = [
  {
    id:"gk",label:"GK",num:"1",name:"Goalkeeper",subtitle:"The Organiser — last line of defence, first attacker",
    color:"#f472b6",bg:"#2a0a1e",
    defend:{
      desc:"Protects the goal and organises the back three from behind. You see the whole pitch, so you lead with your voice.",
      moves:["Set your position between the ball and the middle of the goal","Organise the back three — tell them when to step up or drop","Catch it if you can; if not, punch or parry wide — never across goal","Call early on crosses: 'KEEPER'S!' or 'AWAY!'","When the wide midfielders drop to make a back five, check the line is flat and tell them"],
      cue:"Your voice is your best save. Talk all game."
    },
    attack:{
      desc:"Starts attacks fast and stays connected to the back three as a safety option.",
      moves:["Start attacks fast — roll or throw to a free player","Look for the wide midfielder on the far side first","After a save, get up and look forward before you release it","Push up towards the edge of your box when we are in their half","Stay ready for a back-pass — be our tenth outfield player"],
      cue:"When we have the ball, you are an extra player. Stay alive and stay available."
    },
    build:{
      desc:"The first passer in the build-up. Plays short when it's on, goes longer when they press high.",
      moves:["Play short to a centre-back who has split wide","If they press high, go longer — into a midfielder or the striker","Stay available for back-passes — open your body to both sides","Take your time when nobody presses you — calm heads","Call 'TIME!' or 'MAN ON!' so the receiver knows what's coming"],
      cue:"Short when it's on, long over the press when it's not. You decide — and you tell them."
    },
    press:{
      desc:"Sweeper-keeper when the team presses high. Protects the space behind the back three.",
      moves:["When we press high, step up to the edge of your box","Sweep up balls played over the top of the back three","Shout where the danger is — you can see it first","Keep the back three connected: 'UP!' or 'HOLD!'","If the press is beaten, get back to your line fast"],
      cue:"You are the safety net behind the press. Be brave, be loud, be early."
    }
  },
  {
    id:"cb",label:"CB",num:"5",name:"Centre-Back",subtitle:"The Anchor — leader of the back three",
    color:"#818cf8",bg:"#111238",
    defend:{
      desc:"Guards the middle of the box, marks the striker and covers behind the other two centre-backs.",
      moves:["Protect the middle of the box and mark their striker","Lead the line — decide when the back three steps up and drops","Cover behind the LCB or RCB when they go to the ball","Head it high and wide — clear the danger","Stay goal-side of their striker at all times"],
      cue:"You are the team's anchor. Calm, loud and in the middle."
    },
    attack:{
      desc:"The safety player. Stays back for balance and switches play from side to side.",
      moves:["Stay as the safety player so we can't be counter-attacked","Switch play from one side to the other","Hold your position on the halfway line when we attack","Attack the ball at corners and free kicks","Keep talking — tell the midfield where the space is"],
      cue:"Someone has to stay. That's you. Balance wins games."
    },
    build:{
      desc:"Drops in front of the goalkeeper to give an easy pass, then plays into midfield.",
      moves:["Drop in front of the GK to give an easy pass","Play into midfield; if it's blocked, switch to the free side","Carry the ball forward when nobody presses you","Open your body so you can see both outside centre-backs","Don't force it — a sideways pass that keeps the ball is a good pass"],
      cue:"Calm on the ball. If one side is blocked, the other side is free."
    },
    press:{
      desc:"Sets the height of the defensive line and wins the long ball when the team presses.",
      moves:["You decide how high the line is — call it loud: 'UP!', 'HOLD!', 'DROP!'","Squeeze up behind the midfield so the team stays compact","Win the long ball and the second ball","Stay goal-side of their striker at all times","If the press is beaten, drop and delay — don't dive in"],
      cue:"Up! Hold! Drop! The line goes where your voice tells it."
    }
  },
  {
    id:"ocb",label:"LCB/RCB",num:"3 · 2",name:"Left & Right Centre-Backs",subtitle:"The Wall — defend the channels, start attacks from the back",
    color:"#60a5fa",bg:"#0c1a2e",
    defend:{
      desc:"Defend the left and right channels and stay connected to the CB as one line of three.",
      moves:["Cover your channel; tuck in when the ball is on the other side","Stay goal-side and show attackers down the line, away from goal","Win the first header and the first tackle","Talk to your wide midfielder — two players on their winger","When the wide midfielders drop, you become part of a back five — stay narrow"],
      cue:"Three as one line. If one steps, all step."
    },
    attack:{
      desc:"Step into midfield with the ball when space opens, and overlap only when the other two are covering.",
      moves:["Step into midfield with the ball when space opens","Overlap your wide midfielder ONLY when the CB and the other centre-back are covering","Attack the ball at corners and free kicks","Stay level with the CB when you don't have the ball — keep the three as a line","On a turnover, recover to your channel first"],
      cue:"You can join the attack — but only when the back line is safe behind you."
    },
    build:{
      desc:"Split wide when the goalkeeper has the ball and give an easy pass out from the back.",
      moves:["Split wide towards the touchline when the GK has the ball","Open your body so you can see the whole pitch","Pass into your wide midfielder's feet or into the central midfielder between the lines","If you're pressed, play back to the GK or across to the CB","Receive on your back foot so your next touch goes forward"],
      cue:"Make the pitch big. Splitting wide gives the keeper an easy pass."
    },
    press:{
      desc:"Step up with the CB as one line and win balls played into your channel early.",
      moves:["Step up with the CB as one line — never alone","Squeeze up behind the midfield to keep the team compact","Win balls played into your channel early","If your wide midfielder presses high, cover the space behind them","If the press is beaten, turn and recover to your channel"],
      cue:"Step together, drop together. One line, one voice."
    }
  },
  {
    id:"wm",label:"LM/RM",num:"11 · 7",name:"Left & Right Midfielders",subtitle:"The Engines — width going forward, back five going back",
    color:"#34d399",bg:"#052e1a",
    defend:{
      desc:"Drop back to make a back five when the team is under pressure. Stop crosses and help the centre-back on your side.",
      moves:["Drop back to make a back five when we are under pressure","Stop crosses — stand between the ball and the box","Help your outside centre-back: two players on their winger","Stay between the ball and our goal","Sprint back — never jog. Recovery runs are non-negotiable"],
      cue:"Up and down all game. Width going forward, back five going back."
    },
    attack:{
      desc:"Stay wide and high to stretch their defence. Beat your player, cross early and arrive at the back post.",
      moves:["Stay wide and high to stretch their defence","Take your player on 1v1 or cross early","Arrive at the back post when the ball is on the other side","Combine with the central midfielder and the striker: pass and move","Lose it? Turn and sprint back straight away"],
      cue:"Wide! Make the pitch big — then attack the back post."
    },
    build:{
      desc:"Hold width on the touchline to give the centre-backs an easy pass, and receive facing forward.",
      moves:["Hold your width on the touchline — be an easy pass","Receive side-on so you can face forward","Combine with the central midfielder and the striker: pass and move","Check away, then come short — make space before you show","If it's on, go down the line; if not, play inside and go again"],
      cue:"Turn! Side-on, first touch forward."
    },
    press:{
      desc:"Press their outside defender on the trigger and curve the run to block the pass inside.",
      moves:["Press their outside defender on the trigger","Curve your run to block the pass inside","Force the ball down the line towards the touchline","If they get past you, sprint back — don't stop","If the ball switches to the other side, tuck in narrow"],
      cue:"Curve it! Show them the touchline, never the middle."
    }
  },
  {
    id:"lcm",label:"LCM",num:"6",name:"Left Central Midfielder",subtitle:"The Holder — protect the back three, keep the ball moving",
    color:"#c084fc",bg:"#1a0a2e",
    defend:{
      desc:"Screens the back three and stays close to the RCM so there's no gap in the middle.",
      moves:["Screen the back three — block passes into their striker","Stay close to the RCM; no big gap between you","Track runners coming from their midfield","Organise the middle: 'HOLD!', 'SQUEEZE!'","When the wide midfielders drop, you and the RCM become the midfield two — stay compact"],
      cue:"Look over your shoulder before the ball arrives."
    },
    attack:{
      desc:"Stays back for balance when the RCM goes forward. Switches play and shoots from distance when it opens up.",
      moves:["If the RCM goes forward, you stay back for balance","Switch play to the far side when it's crowded","Shoot from the edge of the box when it opens up","Stay in front of the back three — the link between defence and attack","Lose it? Press straight away — you're the first one back"],
      cue:"One goes, one stays. When the RCM goes — you hold."
    },
    build:{
      desc:"Shows for the ball between their players and keeps it moving with one or two touches.",
      moves:["Show for the ball in the gap between their players","Scan before you receive — know your next pass","One or two touches to keep the ball moving","Receive on the half-turn so you can play forward","If you can't turn, play back and show again"],
      cue:"Scan! Know your next pass before the ball arrives."
    },
    press:{
      desc:"Presses their midfielder as soon as the ball goes in and cuts out passing lanes through the middle.",
      moves:["Press their midfielder as soon as the ball goes in","Cut out the passing lanes through the middle","Win the second ball after headers and blocks","Stay connected to the RCM — never both press the same player","If the press is beaten, drop in front of the back three"],
      cue:"Shut the middle. Make them go wide."
    }
  },
  {
    id:"rcm",label:"RCM",num:"8",name:"Right Central Midfielder",subtitle:"The Runner — box to box, link defence to attack",
    color:"#f87171",bg:"#2a0a0a",
    defend:{
      desc:"Gets goal-side quickly when the ball is lost and stays close to the LCM in the middle.",
      moves:["Get goal-side quickly when we lose the ball","Stay close to the LCM; no big gap between you","Track runners coming from their midfield","Help your wide midfielder when their winger has the ball","Win the ball, then look forward"],
      cue:"Box to box. Get back first, then go again."
    },
    attack:{
      desc:"Arrives late at the edge of the box to support the striker. Plays one-twos and shoots early.",
      moves:["Arrive late at the edge of the box to support the striker","Play one-twos with the RM and the striker","Shoot early and hit the target","Check the LCM is holding before you go","Attack the space the striker leaves when they drop"],
      cue:"Arrive late, arrive fast. When you go forward, check the LCM is holding."
    },
    build:{
      desc:"Shows for the ball between the lines, turns and drives forward when there's space.",
      moves:["Show for the ball in the gap between their players","Scan before you receive — know your next pass","Turn and drive forward when you have space","Play forward early to the striker's feet","Keep moving after you pass — receive again"],
      cue:"Turn and drive. Space in front of you? Go."
    },
    press:{
      desc:"Jumps onto their midfielder on the trigger and wins the second ball.",
      moves:["Jump onto their midfielder on the trigger","Cut out the passing lanes through the middle","Win the second ball after headers and blocks","Press with the striker — the two of you together","If the press is beaten, sprint back goal-side"],
      cue:"Go with the striker — press as a pair, never alone."
    }
  },
  {
    id:"st",label:"ST",num:"9",name:"Striker",subtitle:"The Focal Point — score goals, hold it up, start the press",
    color:"#fb923c",bg:"#2a1200",
    defend:{
      desc:"Our first defender. Slows their attack and blocks the pass into their midfield.",
      moves:["You are our first defender — slow their attack down","Stand in the passing lane to their midfielder (cover shadow)","Don't let their centre-backs pass easily","Stay connected to the midfield two — don't get cut off","Be ready to break the moment we win it"],
      cue:"Defend from the front. Every pass you block is a pass our defence never faces."
    },
    attack:{
      desc:"Runs in behind, attacks the near post on crosses and shoots early.",
      moves:["Run in behind when a midfielder has the ball facing forward","Attack the near post when the ball goes wide","Shoot early — hit the target","Pin their centre-backs so our midfielders get space","Move across the line to find a gap"],
      cue:"Hit the target. A shot on goal is never wasted."
    },
    build:{
      desc:"Holds the ball up with back to goal and brings the midfielders into play.",
      moves:["Hold the ball up with your back to goal; bring others in","Pin their centre-backs to make space for our midfield","Move across the line to find a gap","Show for a longer pass when the keeper is pressed","Lay it off and spin — go again"],
      cue:"Feet! Hold it, bring them in, then turn and go."
    },
    press:{
      desc:"Starts the press on a trigger and curves the run to force the ball one way.",
      moves:["Start the press on a trigger: bad touch, back pass or square pass","Curve your run to force the ball one way","Don't press alone — check the team is coming with you","Block the pass back to their keeper or centre-back","If the press is beaten, drop in front of the midfield"],
      cue:"Press! Curve the run and bring the team with you."
    }
  }
];

const SESSIONS = [
  {num:"01",title:"Understanding the Base Shape — 1-3-4-1",duration:"60 mins",tags:["Shape & Positioning","No opposition"],tagColors:["green","green"],focus:["gk","ocb","cb","wm","lcm","rcm","st"],
    objective:"Every player knows their 1-3-4-1 position, their neighbours, and how the wide midfielders drop to make a back five when we are under pressure.",
    drills:[
      {name:"Warm-Up: Shadow Play",time:"10 min",type:"warm-up",phase:"attack",positions:["gk","ocb","cb","wm","lcm","rcm","st"],setup:"Full pitch marked with cones at each position. No ball needed.",desc:"Players walk through the 1-3-4-1. Coach calls out positions, players find their spot. Repeat at jogging pace. Focus: every player knows their base position AND their two nearest teammates.",progression:"Progress from walking → jogging → light jog. Coach calls 'DEFEND!' and 'ATTACK!' — players shift shape on the call.",cue:"\"Who is to your left? Who is to your right? You should always know — eyes closed.\""},
      {name:"Drill: Back Five Freeze",time:"20 min",type:"drill",phase:"defend",positions:["wm","ocb","cb"],setup:"Full pitch. Two cones for each wide midfielder: their attacking spot and their back-five spot.",desc:"Team holds the 1-3-4-1. Coach shouts 'PRESSURE!' — LM and RM sprint back to make a back five. Coach shouts 'WIDE!' — they burst back out to the touchline high up. Freeze and correct. Repeat 10–15 times.",progression:"Start stationary → jog speed → add a ball being played around between calls.",cue:"\"Wide midfielders — you move the most. Width going forward, back five going back. These are habits, not decisions.\""},
      {name:"Activity: Walking Possession",time:"20 min",type:"activity",phase:"build",positions:["gk","ocb","cb","lcm","rcm"],setup:"Half pitch. Team in the 1-3-4-1. No opposition.",desc:"Pass the ball around at walking pace. Every time the GK has the ball, the LCB and RCB split wide and the CB drops in front of the keeper. Every time the RCM goes forward, the LCM holds. Coach freezes play to check: Are the CBs split? Is one central midfielder always holding?",progression:"Add one passive defender who shadows — not pressing, just showing the space.",cue:"\"LCM — where are your feet right now? If the RCM has gone, you should be in front of the back three.\""},
      {name:"Cool Down: Q&A Circle",time:"10 min",type:"review",phase:"defend",positions:["gk","ocb","cb","wm","lcm","rcm","st"],setup:"Players sit in a circle.",desc:"Coach asks each player: What's your job when we defend? When we attack? In build-up? When we press? Players explain their role back to the group. Peers can add or correct. Reinforce the 5 Rules.",progression:"Next session: ask them again before training starts — can they remember without prompting?",cue:"\"I want to hear it in YOUR words. Not mine. Because then I know you really understand it.\""}
    ]
  },
  {num:"02",title:"Build-up — Split, Show & Play Through",duration:"75 mins",tags:["Build-up","Back Three","Width"],tagColors:["green","green","green"],focus:["gk","ocb","cb","lcm","rcm","wm"],
    objective:"The team builds out from the goalkeeper: CBs split wide, the CB drops, central midfielders show between the lines and wide midfielders hold the touchline.",
    drills:[
      {name:"Drill: Split & Show",time:"20 min",type:"drill",phase:"build",positions:["gk","ocb","cb"],setup:"Defensive third. GK, LCB, CB, RCB. Coach serves balls to the GK.",desc:"GK receives. LCB and RCB split wide to the touchline, CB drops in front of the GK. GK plays short to the free player, who plays back across the line. 10 reps, then add a passive presser.",progression:"Make the presser active. The GK must now choose the free player — or go long if all three are covered.",cue:"\"Make the pitch big. If you're standing next to each other, one presser covers you both.\""},
      {name:"Drill: Through the Middle",time:"20 min",type:"drill",phase:"build",positions:["cb","lcm","rcm","st"],setup:"Half pitch. Back three + LCM + RCM + ST vs 2 pressers.",desc:"Back three play into a central midfielder in the gap between the pressers. LCM and RCM must scan before they receive. Receive on the half-turn and play forward to the striker's feet. Maximum 5 touches before playing forward.",progression:"Add a third presser. The central midfielders must now use one or two touches.",cue:"\"Scan before the ball arrives. If you know your next pass, you've already beaten the press.\""},
      {name:"Drill: Wide Mid Receive & Go",time:"15 min",type:"drill",phase:"build",positions:["wm","ocb"],setup:"15m wide channel on each flank. Outside centre-back, wide midfielder and 1 defender.",desc:"Outside centre-back passes into the wide midfielder on the touchline. Wide midfielder receives side-on, first touch forward, then goes 1v1 down the line or plays inside and goes again. Swap sides each rep.",progression:"Defender starts tight — wide midfielder must check away and come short to make space first.",cue:"\"Side-on, first touch forward. If your back is to goal, you're already in trouble.\""},
      {name:"Game: 9v9 Build-up Bonus",time:"20 min",type:"game",phase:"build",positions:["gk","ocb","cb","lcm","rcm"],setup:"9v9 full pitch. Normal rules.",desc:"Normal match. +1 bonus point for every goal that starts with the GK playing short to a split centre-back. Rewards patient build-up from the back.",progression:"Remove the bonus — the players should build out naturally because they've internalised it.",cue:"\"Calm heads. Short when it's on, long over the press when it's not.\""}
    ]
  },
  {num:"03",title:"The Press — Triggers & the Striker Leads",duration:"60 mins",tags:["Pressing","Triggers","High Intensity"],tagColors:["green","green","amber"],focus:["st","rcm","lcm","wm","cb"],
    objective:"The team presses together on a trigger: back pass, bad touch, square pass, or a player facing their own goal. The striker leads and the back three steps up as one line.",
    drills:[
      {name:"Rondo: Press Trigger",time:"15 min",type:"warm-up",phase:"press",positions:["st","rcm","lcm"],setup:"8x8m square. 5 keep-ball vs 2 pressers.",desc:"5v2 rondo. Pressers only go on a trigger — a bad touch, a back pass or a square pass. One curves the run, one covers the most likely pass. Win it and play forward to a target. Rotate pressers every 90 seconds.",progression:"Shrink the grid to 6x6m — forces pressers to be sharper and quicker.",cue:"\"Don't chase. Wait for the trigger — then go together.\""},
      {name:"Drill: Striker Curves the Press",time:"20 min",type:"drill",phase:"press",positions:["st","wm","rcm"],setup:"Opposition GK + back three build out. Our ST, LM, RM and RCM press.",desc:"Opposition GK plays out. Our striker curves the run to force the ball to one side. The wide midfielder on that side presses their outside defender, curving to block the pass inside. RCM jumps onto the midfielder. 12–15 reps, rotate.",progression:"Add opposition central midfielders — our LCM must now cut the passing lane through the middle.",cue:"\"Striker — curve the run. You're showing them where to go, not just chasing.\""},
      {name:"Game: Five-Second Win-Back",time:"25 min",type:"game",phase:"press",positions:["st","rcm","lcm","wm","cb","ocb"],setup:"9v9 full pitch. Coach on the side with a stopwatch.",desc:"Normal 9v9 match. When a team loses the ball, they have 5 seconds to win it back — coach counts out loud. Winning it back inside 5 seconds scores a bonus point. Back three must step up together behind the press.",progression:"Remove the countdown — players must self-regulate the counter-press.",cue:"\"We lose it, we press — together, for five seconds. Back three: squeeze up behind it.\""}
    ]
  },
  {num:"04",title:"Defending — Back Five & a Compact Middle",duration:"60 mins",tags:["Defending","Recovery Runs","High Intensity"],tagColors:["amber","red","amber"],focus:["wm","ocb","cb","lcm","rcm","gk"],
    objective:"Wide midfielders recover to make a back five in under 5 seconds. Outside centre-backs show attackers down the line. The central midfielders stay compact and screen the back.",
    drills:[
      {name:"Drill: Wide Mid Recovery Sprints",time:"15 min",type:"drill",phase:"defend",positions:["wm"],setup:"LM and RM start high and wide (attacking spot). Cones mark their back-five spot.",desc:"Coach whistles — wide midfielders sprint to their back-five position. Timed with a stopwatch. Target: under 5 seconds. Repeat 8 times each, 30 seconds rest. Do it every session as a warm-up from now on.",progression:"Add the back three — they must shift across as the wide midfielders arrive to make a flat five.",cue:"\"You don't jog back. You never jog back. Sprint first, breathe second.\""},
      {name:"Drill: Show Them the Line",time:"20 min",type:"drill",phase:"defend",positions:["ocb","wm","cb"],setup:"Wide channel, 1v1 then 2v1. Outside centre-back vs winger.",desc:"Winger runs at the outside centre-back. Defender stays goal-side and shows them down the line, away from goal. Progress to 2v1: the wide midfielder arrives to help — two on their winger. CB covers the middle of the box.",progression:"Add a live striker in the box — CB must decide whether to mark or cover.",cue:"\"Outside, never inside. The touchline is your extra defender.\""},
      {name:"Game: Compact Block",time:"25 min",type:"game",phase:"defend",positions:["gk","ocb","cb","wm","lcm","rcm","st"],setup:"9v9 full pitch. Two lines of cones split the pitch into thirds.",desc:"Normal 9v9 match. EXTRA RULE: when defending in our third, all outfield players except the striker must be inside our half — the team must stay compact. GK directs the back five loudly. Coach freezes to check gaps between LCM and RCM.",progression:"Remove the thirds — players must keep the block compact on their own.",cue:"\"GK — you're our eyes. Tell the five where to stand. LCM and RCM — no gap between you.\""}
    ]
  },
  {num:"05",title:"Attacking — Width, Late Runs & the Back Post",duration:"75 mins",tags:["Attacking","Crossing","Combination Play"],tagColors:["green","green","green"],focus:["wm","rcm","st","lcm"],
    objective:"The team attacks with width from the wide midfielders, a late run from the RCM, a striker attacking the near post — and the LCM always holding for balance.",
    drills:[
      {name:"Drill: Cross & Arrive",time:"20 min",type:"drill",phase:"attack",positions:["wm","st","rcm"],setup:"Final third. Wide midfielder on each flank, ST, RCM. GK in goal.",desc:"Ball goes wide to one wide midfielder who crosses early. Striker attacks the near post, the far-side wide midfielder arrives at the back post, RCM arrives late at the edge of the box for the cut-back. 10 reps each side.",progression:"Add two defenders — runs must now be timed to beat them.",cue:"\"Near post, back post, edge of the box — three runs, three chances to score.\""},
      {name:"Drill: One Goes, One Stays",time:"20 min",type:"drill",phase:"attack",positions:["lcm","rcm","cb"],setup:"Half pitch. LCM, RCM, CB + 2 attackers waiting to counter.",desc:"RCM drives forward to join the attack. The moment she goes, the LCM holds in front of the CB. Coach plays a counter-attack ball — LCM and CB must deal with it. Swap who goes forward every few reps.",progression:"Let either central midfielder go — they must call 'GOING!' / 'HOLDING!' every time.",cue:"\"One goes, one stays. Say it out loud so your partner knows.\""},
      {name:"Possession Game: Width & Depth",time:"35 min",type:"game",phase:"attack",positions:["gk","ocb","cb","wm","lcm","rcm","st"],setup:"9v9 full pitch. Normal rules with bonus point system.",desc:"Normal 9v9 match with bonus points: +1 for any goal from a cross by a wide midfielder. +1 for any goal after 5 or more passes. Rewards width and patient build-up.",progression:"Remove the bonus points — they should do it naturally.",cue:"\"The bonus points are just to train your brain. In a real game you do it because it works.\""}
    ]
  },
  {num:"06",title:"Full System Run — Match Simulation",duration:"90 mins",tags:["Match Prep","Full Intensity","Player Ownership"],tagColors:["green","amber","green"],focus:["gk","ocb","cb","wm","lcm","rcm","st"],
    objective:"Players run the 1-3-4-1 independently — in all four phases. Coach observes only. Players lead the debrief. Team takes ownership of the shape.",
    drills:[
      {name:"Activation: Shape Walk-Through",time:"10 min",type:"warm-up",phase:"attack",positions:["gk","ocb","cb","wm","lcm","rcm","st"],setup:"Full pitch. No cones needed — players find their own positions.",desc:"Walk through all four phases — but players lead it. One player calls 'DEFEND!', 'ATTACK!', 'BUILD!' or 'PRESS!' and everyone finds their position. Players explain their own role to a teammate. Coach does not intervene.",progression:"This is the progression — if players can lead it without coaching, they're ready.",cue:"\"Today, I'm not coaching you. You're coaching yourselves. Show me you know this system.\""},
      {name:"9v9 Match Simulation — First Half",time:"25 min",type:"game",phase:"attack",positions:["gk","ocb","cb","wm","lcm","rcm","st"],setup:"Full pitch. Full 9v9. No constraints — just a match.",desc:"Full match, no coach intervention. Coach takes notes only: shape in each phase, back five under pressure, pressing on triggers, one-goes-one-stays in midfield. Note 2–3 breakdown moments for the halftime debrief.",progression:"The whole 6-session plan has been the progression. This is the destination.",cue:"\"Play what you know. Trust the system. Trust each other.\""},
      {name:"Halftime Debrief",time:"10 min",type:"review",phase:"defend",positions:["gk","ocb","cb","wm","lcm","rcm","st"],setup:"Players huddle together. Coach sits back.",desc:"Player-led debrief first. 'What did WE do well?' 'What can WE fix?' Coach then adds two specific tactical points maximum. Keep it positive and specific.",progression:"Gradually hand more of the debrief to players across the season.",cue:"\"I want YOUR answer, not mine. What did you see? You were on the pitch — I wasn't.\""},
      {name:"9v9 Match Simulation — Second Half",time:"25 min",type:"game",phase:"attack",positions:["gk","ocb","cb","wm","lcm","rcm","st"],setup:"Resume the match.",desc:"Resume. Coach may pause play ONCE if a pattern keeps breaking down and a live correction will help. Otherwise let it flow and let players solve problems.",progression:"Future matches — coach pauses less and less.",cue:"\"Sort it out on the pitch. Talk to each other. You have everything you need.\""},
      {name:"Final Review & Celebration",time:"10 min",type:"review",phase:"defend",positions:["gk","ocb","cb","wm","lcm","rcm","st"],setup:"Players sit together. Relaxed atmosphere.",desc:"Celebrate ONE moment from the match where the 1-3-4-1 worked exactly as designed. Name the players involved. Set one specific focus for the next match — a single sentence.",progression:"Players carry this system into matches and keep developing it.",cue:"\"This is YOUR system. You built it. You know it. Now go show everyone else.\""}
    ]
  }
];

const RULES = [
  {num:"01",title:"One goes, one stays",desc:"When the RCM goes forward, the LCM holds in front of the back three. Never both central midfielders forward at once — say 'GOING!' and 'HOLDING!' out loud."},
  {num:"02",title:"Three as one line",desc:"LCB, CB and RCB step up together and drop together. The CB calls it: 'UP!', 'HOLD!', 'DROP!'. If one steps, all step."},
  {num:"03",title:"Width going forward, back five going back",desc:"LM and RM stay wide and high when we attack, and sprint back to make a back five when we are under pressure. No walking back, ever."},
  {num:"04",title:"Press together on a trigger",desc:"Back pass, bad touch, square pass or a player facing their own goal — then we all go and try to win it back within 5 seconds. The striker never presses alone."},
  {num:"05",title:"Talk all game",desc:"The GK and CB organise from the back. Everyone has their 'Shout it' words. If you see it, say it."}
];

const PRINCIPLES = [
  {icon:"🗣️",title:"Communication is the system",desc:"The shape only works if players talk. GK organises, CB sets the line, central midfielders call who goes and who holds."},
  {icon:"🏃‍♀️",title:"Fitness enables the system",desc:"The wide midfielders and the RCM run the furthest — up and down every attack and every recovery. Build fitness into every session."},
  {icon:"↔️",title:"Wide in attack, compact in defence",desc:"With the ball, make the pitch big: CBs split, wide midfielders on the touchline. Without it, make it small: back five, no gap between LCM and RCM."},
  {icon:"⚖️",title:"Every attacker needs a cover",desc:"When the RCM goes, the LCM holds. When an outside centre-back overlaps, the other two cover. Balance is what keeps the system safe."}
];

const POS_COLOR = {gk:"#f472b6",cb:"#818cf8",ocb:"#60a5fa",wm:"#34d399",lcm:"#c084fc",rcm:"#f87171",st:"#fb923c"};
const POS_LABEL = {gk:"GK",cb:"CB",ocb:"LCB/RCB",wm:"LM/RM",lcm:"LCM",rcm:"RCM",st:"ST"};
const DRILL_TYPE = {
  "warm-up":{bg:"rgba(255,230,0,.1)",color:"#FFE600",label:"Warm-Up"},
  "drill":  {bg:"rgba(96,165,250,.1)",color:"#60a5fa",label:"Drill"},
  "activity":{bg:"rgba(251,191,36,.1)",color:"#fbbf24",label:"Activity"},
  "game":   {bg:"rgba(192,132,252,.1)",color:"#c084fc",label:"Game"},
  "review": {bg:"rgba(156,163,175,.1)",color:"#9ca3af",label:"Review"}
};

// ════════════════════════════════════════════════════════ PITCH SHAPES
// Where each player stands in each phase (attacking upwards).
const SHAPES = {
  defend:{ gk:[100,255], lcb:[60,218], cb:[100,222], rcb:[140,218], lm:[22,210], rm:[178,210], lcm:[76,170], rcm:[124,170], st:[100,118] },
  attack:{ gk:[100,212], lcb:[52,168], cb:[100,172], rcb:[148,168], lm:[20,72],  rm:[180,72],  lcm:[86,128], rcm:[124,82],  st:[100,45]  },
  build: { gk:[100,258], lcb:[28,226], cb:[100,232], rcb:[172,226], lm:[16,150], rm:[184,150], lcm:[76,186], rcm:[126,162], st:[100,88]  },
  press: { gk:[100,234], lcb:[58,176], cb:[100,180], rcb:[142,176], lm:[34,96],  rm:[166,96],  lcm:[82,130], rcm:[120,112], st:[100,58]  }
};
const PLAYER_LIST = [
  {id:'gk', label:'GK', pos:'gk'},
  {id:'lcb',label:'LCB',pos:'ocb'},
  {id:'cb', label:'CB', pos:'cb'},
  {id:'rcb',label:'RCB',pos:'ocb'},
  {id:'lm', label:'LM', pos:'wm'},
  {id:'lcm',label:'LCM',pos:'lcm'},
  {id:'rcm',label:'RCM',pos:'rcm'},
  {id:'rm', label:'RM', pos:'wm'},
  {id:'st', label:'ST', pos:'st'}
];

// Movement arrows for the selected position in each phase: [x1,y1,x2,y2]
const ARROWS = {
  gk:{
    defend:[[100,255,84,252]],
    attack:[[100,212,26,82]],
    build:[[100,252,34,228],[100,252,98,100]],
    press:[[100,256,100,240]]
  },
  cb:{
    defend:[[100,222,100,128]],
    attack:[[100,172,172,80]],
    build:[[100,210,100,226],[100,232,80,188]],
    press:[[100,222,100,186]]
  },
  ocb:{
    defend:[[60,218,40,200],[140,218,160,200]],
    attack:[[52,168,24,104]],
    build:[[58,218,34,226],[142,218,166,226]],
    press:[[60,216,58,182],[140,216,142,182]]
  },
  wm:{
    defend:[[22,150,22,202],[178,150,178,202]],
    attack:[[20,72,72,30],[180,72,180,40]],
    build:[[16,150,18,110],[184,150,182,110]],
    press:[[34,96,46,58],[166,96,154,58]]
  },
  lcm:{
    defend:[[76,170,92,150]],
    attack:[[86,128,22,78]],
    build:[[70,196,76,190],[76,186,98,170]],
    press:[[82,130,90,104]]
  },
  rcm:{
    defend:[[124,128,124,164]],
    attack:[[124,124,118,58]],
    build:[[126,162,126,124]],
    press:[[120,112,114,86]]
  },
  st:{
    defend:[[100,96,100,112]],
    attack:[[100,45,80,28]],
    build:[[100,72,100,82]],
    press:[[100,58,72,34]]
  }
};

// ════════════════════════════════════════════════════════ TRANSITIONS
// Out of possession under pressure: back five (1-5-2-1). In possession: 1-3-4-1.

const TRANSITIONS = {
  d2a: {
    label: 'Defend → Attack',
    fromShape: '1-5-2-1', fromDesc: 'Out of possession',
    toShape: '1-3-4-1', toDesc: 'In possession',
    trigger: 'The moment we win the ball, the first look is FORWARD — to the striker or a wide midfielder. If it isn\'t on, keep it. LM and RM burst out of the back five to the touchline, LCB and RCB split wide, and the central midfielders call "GOING!" / "HOLDING!". The 1-3-4-1 must be live within 3 seconds.',
    timings: [
      { num:'0s', label:'Ball won — look forward' },
      { num:'1s', label:'LM & RM burst wide — striker shows' },
      { num:'2s', label:'CBs split — RCM goes, LCM holds' },
      { num:'3s', label:'Full 1-3-4-1 live' },
    ],
    teamWave: [
      { num:'1', label:'Look Forward', text:'Whoever wins the ball looks forward first — striker\'s feet, or a wide midfielder going down the line. The striker shows for the ball or runs in behind. If the forward pass isn\'t on, keep the ball.' },
      { num:'2', label:'Width Unlocked', text:'LM and RM leave the back five and sprint to the touchline, high and wide. LCB and RCB split towards the touchlines. The CB holds the middle as the safety player.' },
      { num:'3', label:'One Goes, One Stays', text:'The RCM drives forward to arrive late at the edge of the box. The LCM holds in front of the back three for balance. They say it out loud: "GOING!" / "HOLDING!".' },
      { num:'4', label:'Shape Locked', text:'Full 1-3-4-1 is live: three at the back, width from the wide midfielders, a late runner from midfield and a striker pinning their centre-backs. Near post, back post, edge of the box — three ways to score.' },
    ],
    mistakes: [
      'Wide midfielders staying in the back five after we win it — we have no width and the striker is isolated',
      'Both central midfielders going forward — nobody screens the back three if we lose it',
      'Passing backwards or sideways first — the first look must always be forward',
      'Outside centre-backs staying narrow — the keeper and CB have no easy pass',
      'Striker standing still — show for the ball or run in behind',
    ],
    players: [
      { id:'gk', label:'GK', name:'Goalkeeper', color:POS_COLOR.gk, subtitle:'Starts the attack and calls the shape',
        steps:[
          {t:'0s',text:'Win it or save it — get up and look forward straight away'},
          {t:'1s',text:'Roll or throw to a free player — far-side wide midfielder first'},
          {t:'2s',text:'Call "SPLIT!" so the LCB and RCB go wide'},
          {t:'3s',text:'Step up towards the edge of the box — stay available for a back-pass'},
        ],
        cue:'You set the tempo. Look forward, release fast, then talk.' },
      { id:'cb', label:'CB', name:'Centre-Back', color:POS_COLOR.cb, subtitle:'Holds the middle — the safety player',
        steps:[
          {t:'0s',text:'Win it — look forward; if not on, play simple'},
          {t:'1s',text:'Hold the middle as the outside centre-backs split'},
          {t:'2s',text:'Push the back three up to the halfway line together: "UP!"'},
          {t:'3s',text:'Stay as the safety player — ready to switch play side to side'},
        ],
        cue:'Someone has to stay. That\'s you. Push the line up, then hold.' },
      { id:'ocb', label:'LCB / RCB', name:'Left & Right Centre-Backs', color:POS_COLOR.ocb, subtitle:'Split wide and give easy passes',
        steps:[
          {t:'0s',text:'Win it — first look forward to your wide midfielder'},
          {t:'1s',text:'Split wide towards the touchline'},
          {t:'2s',text:'Open your body so you can see the whole pitch'},
          {t:'3s',text:'Step into midfield with the ball if space opens — overlap only when covered'},
        ],
        cue:'Make the pitch big. Split, show, play forward.' },
      { id:'wm', label:'LM / RM', name:'Left & Right Midfielders', color:POS_COLOR.wm, subtitle:'The biggest movers — from back five to winger',
        steps:[
          {t:'0s',text:'Read the turnover — turn your body to go forward'},
          {t:'1s',text:'Burst out of the back five towards the touchline, high and wide'},
          {t:'2s',text:'Show for the ball side-on so your first touch goes forward'},
          {t:'3s',text:'Hold your width — stretch their defence, attack the back post when the ball is on the other side'},
        ],
        cue:'The moment we win it — you\'re a winger. Width going forward.' },
      { id:'lcm', label:'LCM', name:'Left Central Midfielder', color:POS_COLOR.lcm, subtitle:'The holder — balance behind the attack',
        steps:[
          {t:'0s',text:'Win the second ball — look forward'},
          {t:'1s',text:'Show for the ball between their players'},
          {t:'2s',text:'Call "HOLDING!" when the RCM goes'},
          {t:'3s',text:'Stay in front of the back three — switch play when it\'s crowded'},
        ],
        cue:'One goes, one stays. When the RCM goes — you hold.' },
      { id:'rcm', label:'RCM', name:'Right Central Midfielder', color:POS_COLOR.rcm, subtitle:'The runner — drives forward to support the striker',
        steps:[
          {t:'0s',text:'Win it — turn and look forward'},
          {t:'1s',text:'Call "GOING!" and drive into the space ahead'},
          {t:'2s',text:'Support the striker — one-twos, third-man runs'},
          {t:'3s',text:'Arrive late at the edge of the box — ready to shoot'},
        ],
        cue:'Arrive late, arrive fast. Check the LCM is holding, then GO.' },
      { id:'st', label:'ST', name:'Striker', color:POS_COLOR.st, subtitle:'The target — show or run in behind',
        steps:[
          {t:'0s',text:'We win it — move straight away, don\'t watch'},
          {t:'0.5s',text:'Show for the ball to feet, or run in behind if a midfielder is facing forward'},
          {t:'2s',text:'Hold it up and bring the RCM and wide midfielders into play'},
          {t:'3s',text:'Pin their centre-backs — attack the near post when the ball goes wide'},
        ],
        cue:'Feet or in behind — make the choice and make it early.' },
    ],
  },
  a2d: {
    label: 'Attack → Defend',
    fromShape: '1-3-4-1', fromDesc: 'In possession',
    toShape: '1-5-2-1', toDesc: 'Out of possession',
    trigger: 'The moment we lose the ball, the nearest players press together to win it back within 5 seconds — the striker leads, never alone. If it isn\'t won back, the GK calls "SHAPE!": LM and RM sprint back to make a back five, and the LCM and RCM close the gap in the middle.',
    timings: [
      { num:'0s', label:'Possession lost' },
      { num:'1s', label:'Nearest players press — striker leads' },
      { num:'5s', label:'Win-back window closes' },
      { num:'6s', label:'Back five set — middle compact' },
    ],
    teamWave: [
      { num:'1', label:'Counter-Press (0–5 seconds)', text:'The nearest players press together straight away. The striker curves the run, the RCM jumps onto their midfielder, the wide midfielder on that side presses their outside defender. Back three squeeze up behind it.' },
      { num:'2', label:'Wide Midfielders Sprint (0–5 seconds)', text:'If the ball isn\'t won back, LM and RM sprint back to make a back five. No walking, no jogging. Sprint first, breathe second.' },
      { num:'3', label:'Middle Closes (0–4 seconds)', text:'LCM drops in front of the back three to screen the striker. RCM gets goal-side and stays close to the LCM — no gap between them.' },
      { num:'4', label:'Shape Locked (6 seconds)', text:'Back five set and flat. Midfield two compact. Striker defending from the front, blocking the pass into their midfield. GK organising. Now the opposition has to break us down.' },
    ],
    mistakes: [
      'Wide midfielders jogging back — the opposition gets a 2v1 in the wide channel',
      'Striker pressing alone — easy for them to play around, and the team is split in two',
      'One outside centre-back stepping up on their own — leaves a gap behind the line',
      'LCM and RCM both pressing the ball — nobody screens the back, big gap in the middle',
      'Nobody calling "SHAPE!" — players hesitate between pressing and recovering',
    ],
    players: [
      { id:'gk', label:'GK', name:'Goalkeeper', color:POS_COLOR.gk, subtitle:'First voice after the turnover',
        steps:[
          {t:'0s',text:'Spot the turnover — call "PRESS!" or "SHAPE!" loudly'},
          {t:'1s',text:'Step back to cover any ball played over the top'},
          {t:'3s',text:'Tell the wide midfielders where to stand in the back five'},
          {t:'6s',text:'Set behind a flat back five — scan for the next threat'},
        ],
        cue:'Be the first voice. The faster you call it, the faster we get back.' },
      { id:'cb', label:'CB', name:'Centre-Back', color:POS_COLOR.cb, subtitle:'Sets the line while the team recovers',
        steps:[
          {t:'0s',text:'Possession lost — stay goal-side of their striker'},
          {t:'1s',text:'If we are pressing, squeeze up behind the midfield: "UP!"'},
          {t:'5s',text:'If the press is beaten: "DROP!" — the line drops together'},
          {t:'6s',text:'Hold the middle of the back five — protect the box'},
        ],
        cue:'Up when we press, drop when it\'s beaten. The line goes where your voice tells it.' },
      { id:'ocb', label:'LCB / RCB', name:'Left & Right Centre-Backs', color:POS_COLOR.ocb, subtitle:'Back to the channel — part of the five',
        steps:[
          {t:'0s',text:'Possession lost — recover to your channel first'},
          {t:'1s',text:'Step up with the CB as one line if we press — never alone'},
          {t:'5s',text:'Tuck in as the wide midfielder arrives beside you'},
          {t:'6s',text:'Part of a flat back five — show attackers down the line'},
        ],
        cue:'Step together, drop together. Your wide midfielder is coming — tuck in.' },
      { id:'wm', label:'LM / RM', name:'Left & Right Midfielders', color:POS_COLOR.wm, subtitle:'The hardest run — high and wide to back five',
        steps:[
          {t:'0s',text:'Ball-side: press their outside defender, curving to block the pass inside'},
          {t:'0s',text:'Far side: turn and sprint back straight away'},
          {t:'5s',text:'Press beaten? Sprint back to the back five — don\'t stop'},
          {t:'6s',text:'In the back five, between the ball and our goal — stop crosses'},
        ],
        cue:'This is the hardest run in the system. Do it every time without being asked.' },
      { id:'lcm', label:'LCM', name:'Left Central Midfielder', color:POS_COLOR.lcm, subtitle:'Screens the back the instant we lose it',
        steps:[
          {t:'0s',text:'Possession lost — press their midfielder if you\'re nearest'},
          {t:'1s',text:'Otherwise drop in front of the back three — block the pass to their striker'},
          {t:'4s',text:'Stay close to the RCM — no gap between you'},
          {t:'6s',text:'Midfield two compact — track runners from their midfield'},
        ],
        cue:'You\'re the first one back. Shut the middle.' },
      { id:'rcm', label:'RCM', name:'Right Central Midfielder', color:POS_COLOR.rcm, subtitle:'From the edge of their box back to goal-side',
        steps:[
          {t:'0s',text:'Possession lost — jump onto their midfielder with the striker'},
          {t:'3s',text:'Press beaten? Sprint back goal-side'},
          {t:'4s',text:'Join the LCM in the middle — no gap between you'},
          {t:'6s',text:'Help your wide midfielder if their winger has the ball'},
        ],
        cue:'Box to box. You went forward — now get back first.' },
      { id:'st', label:'ST', name:'Striker', color:POS_COLOR.st, subtitle:'The first defender — delays while the team gets back',
        steps:[
          {t:'0s',text:'Possession lost — press straight away if the team is with you'},
          {t:'1s',text:'Curve your run to force the ball one way'},
          {t:'3s',text:'Block the pass into their midfielder (cover shadow)'},
          {t:'6s',text:'Defend from the front — stay connected to the midfield two'},
        ],
        cue:'Your press buys everyone time. Curve it, delay it, and never press alone.' },
    ],
  },
};
