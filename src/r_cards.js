
/* ==================================================================================
   CITY LIFE: THE CARDS
   Everything the game can deal you is in this file. To add an event, copy one and change it.

   ev('id', FROM_AGE, TO_AGE, 'place', "What happens.",
      { t:"Left answer",  r:"What comes of it", joy:4 },          // swipe left
      { t:"Right answer", r:"What comes of it", rep:6, hp:-3 },   // swipe right
      { brave:{ t:"What the trait card does", r:"What comes of it", rep:8 } },   // trait cards you can play on it (optional)
      { if:'dog' })                                               // extra rules (optional)

   What an answer can change:   hp health · joy happiness · iq smarts · rep your name around town · cash dollars · heat trouble
                                fam family · fr best friend · riv rival (up means you get along)
   What else it can do:         set:'flag'  remember something          un:'flag'  forget it
                                later:['id',2,5]  deal that card 2 to 5 years from now
                                s:"A line for your life story"
                                k:'lie' | 'sneak' | 'body' | 'show' | 'tech' | 'adult'   lets quirks bend it
                                odds:.5, by:'hp', win:{...}, lose:{...}   a gamble. The chance is printed on the card, and that stat moves it
                                boost:.2      makes your next aspiration step likelier
   Extra rules:                 if:'flag' or if:['dog','!tight']   need:{iq:60}   max:{iq:40}   q:'quirk id'   only:true (never dealt at random)
   Places:                      home school street park shop doc night stage sport hall people pets
   Names:                       {P} the grown-up who raises you · {F} best friend · {R} rival · {S} brother or sister · {T} teacher · {N} you · {D} your pet
   ================================================================================== */
const CL_EV=[],ev=(id,a,b,at,t,l,r,p,x)=>CL_EV.push({id,a,b,at,t,l,r,p:p||{},...x});

/* ---------- 0: BORN ---------- */
ev('born1',0,0,'doc',"You are four minutes old. A doctor is holding you up like a trophy.",
 {t:"Scream",r:"Strong lungs. The whole floor knows you're here.",rep:4,hp:2},
 {t:"Stare him down",r:"He blinks first. “This one's going to be trouble,” he says, impressed.",iq:3,rep:2,s:"Won a staring contest at four minutes old"});
ev('born2',0,0,'home',"Nine relatives lean over the crib and wait for you to do something.",
 {t:"Grab a nose",r:"It's Uncle Ray's. He cries. Everyone else cheers.",joy:5,fam:4,s:"Made Uncle Ray cry in your first week"},
 {t:"Fall asleep",r:"They whisper for two hours straight. You have power now.",hp:4,fam:2});
ev('born3',0,0,'street',"Your first ride home. The taxi driver asks if you're the new boss.",
 {t:"Smile",r:"He turns the meter off. You're already saving the family money.",fam:5,joy:3},
 {t:"Throw up",r:"He turns the meter off. For different reasons.",hp:-2,joy:4,s:"Threw up in a taxi on day two"});

/* ---------- 1 TO 2 ---------- */
ev('word',1,2,'home',"The whole family leans in for your first word.",
 {t:"“{P}”",r:"{P} calls everyone in the phone book.",fam:9,joy:3,s:"First word: “{P}”"},
 {t:"“No”",r:"You like how it feels. You say it for eleven months.",iq:4,fam:-3,rep:3,s:"First word: “No”"});
ev('crayon',1,2,'home',"There's a clean white wall. There's a crayon in your hand.",
 {t:"One small dot",r:"Tasteful. Nobody notices for a year.",iq:2,joy:2},
 {t:"The whole wall",r:"{P} sighs, then takes a photo. It stays up.",joy:7,fam:-2,set:'wall',later:['mural',9,12],s:"Drew on the entire living room wall"});
ev('walk',1,2,'home',"You just learned to walk. The front door is open.",
 {t:"Walk to {P}",r:"Four steps and a face-plant into a hug.",fam:6,joy:4},
 {t:"Walk to the door",r:"You make it to the bakery on the corner. They give you a roll and call home.",joy:6,rep:4,fam:-3,s:"Ran away to a bakery at age one"});
ev('peas',1,2,'home',"Peas.",
 {t:"Eat them",r:"Fine. FINE.",hp:5,joy:-2},
 {t:"Launch them",r:"One sticks to the ceiling. It is still there. It will always be there.",joy:6,hp:-1,set:'pea'});
ev('bath',1,2,'home',"Bath time. The bathroom door is not locked.",
 {t:"Get in",r:"You flood it a little, but in a clean way.",hp:4},
 {t:"Run for it",r:"You do two laps of the hallway, soaking wet and free. A neighbor claps.",joy:7,rep:2});
ev('sibday',1,3,'home',"{S} built a tower out of every block in the house.",
 {t:"Add a block",r:"It's the best block. {S} says so.",fam:6,joy:2},
 {t:"Become a dinosaur",r:"The tower falls. So does your relationship, until lunch.",joy:6,fam:-4},null,{if:'sib'});

/* ---------- 3 TO 4 ---------- */
ev('elevator',3,4,'home',"Your imaginary friend, Mr. Elevator, would like a seat at dinner.",
 {t:"Set him a plate",r:"He doesn't touch his food. {P} pretends not to worry.",joy:6,iq:2,set:'elevator',later:['elevator2',8,12],s:"Best friend: an elevator nobody else could see"},
 {t:"Tell him it's over",r:"He takes it badly. He goes down. All the way down.",iq:3,joy:-3},
 {heart:{t:"Ask how he's doing",r:"He's had a rough week. You talk for an hour. {P} writes it down for later.",joy:7,fam:4}});
ev('haircut',3,5,'home',"Scissors. A mirror. Nobody watching.",
 {t:"Put them back",r:"You will wonder about this for the rest of your life.",iq:3,fam:2},
 {t:"Give yourself a haircut",r:"It's bold. It's uneven. It's picture day tomorrow.",joy:8,rep:4,fam:-2,set:'badhair',s:"Cut your own hair the night before picture day"},
 {hands:{t:"Do it properly",r:"It's genuinely good. {P} asks for one too.",joy:5,rep:4,fam:5}});
ev('swing',3,5,'park',"A bigger kid is sitting on your swing and not even swinging.",
 {t:"Wait",r:"You wait forty minutes. You learn patience, and also his name. It's Gary.",iq:3,joy:-3},
 {t:"“That's mine”",r:"He looks at you. He looks at the swing. He gets off.",rep:6,joy:4},
 {tongue:{t:"Offer him a deal",r:"He pushes, you swing, then you trade. Gary has never been treated this fairly.",rep:7,joy:6},
  fuse:{t:"Yell his full name",r:"You don't know his full name. You make one up. It works anyway.",rep:8,heat:3},
  heart:{t:"Ask why he's sad",r:"His fish died. You sit in the sand together. You get the swing and a friend for the day.",joy:7,rep:4}});
ev('goldfish',3,5,'pets',"{P} says your goldfish “went to live upstate.”",
 {t:"Believe it",r:"You hope he likes trees.",joy:4,fam:2},
 {t:"Ask for the address",r:"There's a long silence. Then a very honest talk, and ice cream.",iq:6,joy:-3,fam:4,s:"Learned the truth about the goldfish"},
 {eyes:{t:"Point at the toilet",r:"{P} puts down the newspaper. “How long have you known?”",iq:8,fam:2}});
ev('lost',3,5,'shop',"You're lost in a department store the size of the moon.",
 {t:"Stand very still",r:"A guard finds you in ninety seconds. You're a natural.",iq:3,fam:3},
 {t:"Take the microphone",r:"“ATTENTION. I HAVE LOST A {P}.” {P} is found in seconds, and red as a stop sign.",rep:7,joy:5,k:'show',s:"Paged your own family over a store loudspeaker"},
 {ice:{t:"Go furniture shopping",r:"They find you in the beds, feet up, comparing two pillows.",joy:8,rep:3},
  tongue:{t:"Ask for the manager",r:"You get a tour, a balloon and a ride home in the store van.",rep:8,joy:4},
  brave:{t:"Climb the display",r:"You wave from the top of forty towels. Everyone sees you, including {P}, who has stopped breathing.",rep:7,joy:6,fam:-2}});
ev('pigeon',3,6,'pets',"A pigeon walks into the kitchen like it pays rent.",
 {t:"Feed it",r:"It eats, nods and leaves. It'll be back.",joy:5,set:'pigeon',later:['pigeon2',5,9]},
 {t:"Shoo it out",r:"It looks back once, from the window ledge. You've made an enemy.",hp:1,joy:-1,set:'pigeonfoe',later:['pigeon3',5,9]},
 {ice:{t:"Charge it rent",r:"It pays in a bottle cap, two buttons and a dollar. Fair.",cash:1,joy:6,iq:2}});
ev('nap',3,4,'school',"Preschool. Nap time. You are not tired.",
 {t:"Pretend",r:"You study the ceiling and hear the teachers gossip. You learn a lot.",iq:5,k:'sneak'},
 {t:"Start a parade",r:"Fourteen kids, one drum, no witnesses. Well, three teachers.",rep:7,joy:6,heat:3,s:"Led a nap-time uprising"},
 {clown:{t:"Snore as a joke",r:"You snore so loud that everyone laughs, and then you really fall asleep.",joy:7,rep:4,hp:2}});

/* ---------- 5 TO 7 ---------- */
ev('friend',5,5,'school',"First day of school. A kid named {F} holds out half a sandwich. It's only ketchup.",
 {t:"Take a bite",r:"It's terrible. You eat all of it. You've just made a best friend.",fr:16,joy:5,hp:-1,set:'ketchup',s:"Met {F} over a ketchup sandwich"},
 {t:"Trade your pudding",r:"Fair deal. You shake on it, and you've just made a best friend.",fr:11,joy:6,iq:2,s:"Met {F} in a pudding trade"},
 {clown:{t:"Wear it as a hat",r:"{F} laughs so hard that milk happens. Best friends, instantly.",fr:20,joy:9,rep:4,s:"Met {F} while wearing a sandwich"},
  hustle:{t:"Sell it to Gary",r:"You get a dollar and split it with {F}. Best friends and business partners.",fr:14,cash:1,iq:3,s:"Met {F}, sold a sandwich, split the money"}},{first:true});
ev('rival',6,6,'school',"{R} tells the whole class you still sleep with a blanket. You do.",
 {t:"“No I don't”",r:"{R} pulls out a photo. Where did {R} get a photo?",rep:-5,riv:-10,joy:-3,k:'lie',truth:{r:"“Yes. His name is Blanket.” The honesty stuns the room. Two other kids admit theirs.",rep:6,riv:-4,joy:4},s:"{R} became your rival over a blanket"},
 {t:"“So what?”",r:"Silence. Then somebody says “...me too.” {R} isn't happy about it.",rep:6,riv:-7,joy:3,s:"{R} became your rival over a blanket"},
 {fuse:{t:"Throw a glue stick",r:"Direct hit. {R} has glue in one eyebrow for a week. This isn't over.",rep:5,heat:7,riv:-16,s:"Opened the war with {R} with a glue stick"},
  tongue:{t:"Ask about {R}'s blanket",r:"{R} goes very quiet. {R} has two.",rep:9,riv:-5,s:"Out-talked {R} on day one of the rivalry"},
  heart:{t:"Offer to share it",r:"{R} doesn't know what to do with that. Neither does anybody. You win?",rep:4,riv:12,joy:3,s:"Offered your rival {R} a blanket"}},{first:true});
ev('showtell',5,7,'school',"Show and tell. You forgot. It's your turn.",
 {t:"Hold up a pencil",r:"You talk about the pencil for five minutes. People start to care about the pencil.",iq:4,rep:3},
 {t:"Tell a family secret",r:"The class learns what {P} said about the neighbors. The neighbors' kid is in the class.",rep:7,fam:-7,joy:3,k:'show'},
 {clown:{t:"Show them your walk",r:"You have eleven walks. The last one gets applause.",rep:9,joy:6},
  tongue:{t:"Sell the empty hands",r:"“This,” you say, “is what nothing looks like.” {T} tears up a little.",iq:4,rep:7},
  photo:{t:"Recite the bus map",r:"Every stop, both directions, with transfers. {T} asks you to sit down, gently.",iq:8,rep:3}});
ev('tooth',5,7,'home',"You lost your first tooth. Really lost it. It's gone.",
 {t:"Leave an IOU",r:"The tooth fairy respects paperwork. Two dollars.",cash:2,iq:3,joy:3},
 {t:"Use a bit of chalk",r:"One dollar, and a note: “Nice try.”",cash:1,joy:4,k:'lie',truth:{r:"You write “this is chalk” next to the chalk. The tooth fairy leaves three dollars.",cash:3,joy:4}},
 {hustle:{t:"Ask for half up front",r:"The tooth fairy leaves a counter-offer. You settle at four dollars.",cash:4,iq:3,joy:4},
  eyes:{t:"Find it",r:"Behind the radiator, next to three pens and a fork. Two dollars and a clean radiator.",cash:2,fam:4}});
ev('bike',5,8,'street',"Training wheels come off today. The big hill is right there.",
 {t:"One more week",r:"You circle the block at walking speed. A pigeon overtakes you.",hp:1,joy:-1},
 {t:"Take the hill",odds:.55,by:'hp',k:'body',win:{r:"You fly. The whole block hears you yelling all the way down.",joy:11,rep:6,s:"Rode down the big hill with no training wheels"},lose:{r:"You fly. Then you land. Seven stitches and a very good story.",hp:-11,rep:5,joy:-2,s:"Got seven stitches from the big hill"}},
 {brave:{t:"No hands",r:"Two cars stop to watch. An old man takes off his hat.",joy:12,rep:9,hp:-2,s:"Rode down the big hill with no hands"},
  tinker:{t:"Rebuild the brakes first",r:"It's now the safest and strangest bike on the block. Kids line up for tune-ups.",iq:7,cash:4,joy:4}});
ev('spelling',6,8,'school',"Spelling test in ten minutes. You haven't looked at the list.",
 {t:"Cram",r:"Six out of ten. “Necessary” was not necessary.",iq:4,joy:-2},
 {t:"Write it on your hand",odds:.5,by:'iq',k:'sneak',win:{r:"Ten out of ten. Your hand is the smartest part of you.",rep:4,heat:3},lose:{r:"Your hand sweats. {T} asks why you're blue.",rep:-4,heat:9,joy:-3}},
 {photo:{t:"Look at the list once",r:"Once is enough. {T} checks both your hands anyway.",iq:8,rep:4},
  tongue:{t:"Argue about the word “receipt”",r:"Why is there a P in it? {T} has no answer. The test is moved to Friday.",rep:7,iq:3}});
ev('hamster',6,9,'pets',"It's your weekend with Captain Biscuit, the class hamster.",
 {t:"Follow the care sheet",r:"He goes back on Monday slightly heavier and very loved.",rep:4,iq:2,joy:3},
 {t:"Show him the city",odds:.45,by:'joy',win:{r:"He sees the harbor. He'll never be the same. Neither will you.",joy:10,rep:3,s:"Took the class hamster to see the harbor"},lose:{r:"You turn around for one second. He's gone. You buy a look-alike before Monday.",joy:-6,cash:-6,heat:4,set:'biscuit',later:['biscuit2',5,9],s:"Lost the class hamster and told nobody"}},
 {tinker:{t:"Build him an apartment",r:"Three floors and a working elevator. He refuses to leave on Monday.",iq:7,joy:6,rep:4},
  ice:{t:"Teach him poker face",r:"He gives nothing away. You both go far that weekend.",joy:7},
  hands:{t:"Take him out, but hold on",r:"He sees the harbor from your top pocket. One near miss with a gull. Home by six.",joy:10,rep:4,s:"Took the class hamster to see the harbor, and brought him back"}});
ev('lemonade',6,9,'street',"You and {F} open a lemonade stand. What does a cup cost?",
 {t:"Fifty cents",r:"You sell out by noon and wipe down the table like professionals.",cash:9,rep:4,fr:4},
 {t:"Four dollars",r:"Two customers. One of them is a lawyer. He respects it.",cash:8,iq:3,fr:-2},
 {hustle:{t:"Free lemonade, paid cups",r:"A crowd forms. A man in a suit writes something down.",cash:24,iq:5,rep:3,s:"Invented free lemonade with paid cups"},
  tongue:{t:"Sell the view",r:"It's a view of a parking garage. They leave feeling lucky.",cash:17,rep:5}});
ev('change',6,9,'street',"The ice cream man hands you five dollars too much change.",
 {t:"Give it back",r:"He looks at you for a long time. “Name's Sal,” he says. “I'll remember this.”",joy:3,rep:4,set:'salgood',later:['sal1',4,8]},
 {t:"Keep walking",r:"Five dollars. That night the truck's jingle sounds a bit like your name.",cash:5,heat:3,set:'salbad',later:['sal2',4,8],k:'sneak'},
 {ice:{t:"Say “We're even”",r:"He nods slowly. You have no idea what just happened, but you respect each other.",cash:5,rep:5}});
ev('lunch',6,9,'school',"Someone has been stealing lunches. Today it was yours.",
 {t:"Go hungry",r:"By two o'clock you can hear colors.",hp:-4,joy:-4},
 {t:"Set a trap",r:"You pack a mustard and marshmallow sandwich. At 12:15, Gary screams.",iq:5,rep:7,joy:5,s:"Solved the case of the stolen lunches"},
 {eyes:{t:"Follow the crumbs",r:"They lead to the teachers' lounge. You close the door. You say nothing. You eat well all year.",iq:6,heat:2,hp:3},
  heart:{t:"Leave an extra lunch",r:"It's gone by noon. The next day there's a thank-you drawing in your cubby.",joy:8,rep:4},
  fuse:{t:"Stand on the table",r:"“WHOEVER IT IS, I WILL FIND YOU.” The stealing stops. So do some friendships.",rep:6,joy:-1,heat:3},
  hands:{t:"Catch the thief's sleeve",r:"It's Gary. He's holding your pudding. He gives it back, and then his own.",rep:7,joy:5}});
ev('blackout',6,10,'night',"The power goes out on the whole block.",
 {t:"Read by flashlight",r:"You finish the book as the lights come back. Perfect timing.",iq:6,joy:2},
 {t:"Go up on the roof",r:"Everybody's up there. Someone has a grill. You can see actual stars.",joy:9,fam:5,rep:2,s:"Saw real stars from the roof during the blackout"},
 {tinker:{t:"Look at the fuse box",r:"You flip one switch. The whole building cheers. You take a bow in the dark.",iq:6,rep:9,s:"Turned the lights back on for the whole building"},
  tongue:{t:"Tell ghost stories",r:"Three grown men sleep with the hall light on for a month.",rep:7,joy:6},
  hustle:{t:"Sell candles",r:"You had six candles. Now you have eighteen dollars and no candles.",cash:18,iq:3,rep:-2},
  hands:{t:"Catch Mr. Diaz's cake",r:"It leaves the plate in total darkness. You catch it. You don't know how. There's cake for everyone.",rep:7,joy:7}});
ev('snow',6,11,'street',"Snow day.",
 {t:"Build a fort with {F}",r:"It has two rooms and a policy on visitors.",joy:8,fr:7,hp:2},
 {t:"Shovel for money",r:"Eleven stoops, thirty dollars, and arms like noodles.",cash:30,hp:2,rep:3},
 {brave:{t:"Sled down the library steps",r:"Forty-one steps. The librarian holds up a card that says 9.5.",joy:11,rep:7,hp:-3},
  hands:{t:"Start the snowball war",r:"You don't miss. By noon they're offering you terms.",joy:8,rep:7,riv:-3}});
ev('train',6,10,'street',"The train doors close. You're inside. {P} is not.",
 {t:"Off at the next stop",r:"{P} runs there and beats the train. You didn't know {P} could run.",fam:7,iq:3,joy:2},
 {t:"Ride to the end",r:"The end of the line is a beach. You come home at six with a shell and a police officer.",joy:8,fam:-6,rep:5,s:"Rode the train to the end of the line, alone"},
 {ice:{t:"Wave calmly",r:"You mouth “it's fine.” Strangers take notes on how to be you.",rep:6,iq:3,fam:2},
  photo:{t:"You know the map",r:"Two transfers later, you're home before {P} is. You've made tea.",iq:7,fam:4},
  brave:{t:"Pull the emergency cord",r:"Eight hundred people are late. {P} hugs you so hard that nobody can stay mad.",fam:8,heat:5,rep:4,s:"Stopped a whole train to get back to {P}"}});
ev('shot',5,8,'doc',"The doctor says you'll feel “a little pinch.”",
 {t:"Look away",r:"It was a pinch. You get a sticker that says HERO.",hp:6,joy:1},
 {t:"Hide under the table",r:"They get you anyway, but now it's a story they tell at parties.",hp:4,joy:-3,rep:2},
 {brave:{t:"Watch the needle",r:"The doctor gets nervous. You get two stickers.",hp:6,rep:5,joy:3},
  hustle:{t:"Negotiate stickers",r:"Eleven stickers. You sell six in the waiting room.",hp:5,cash:3,joy:4}});

/* ---------- 8 TO 10 ---------- */
ev('window',7,10,'street',"Your baseball just went through Mrs. Okafor's window.",
 {t:"Walk away whistling",r:"You make it around the corner. The ball has your name on it.",heat:6,joy:-2,set:'okbad',later:['okafor2',3,6],k:'sneak'},
 {t:"Knock on her door",r:"She makes you sweep up the glass. Then she makes you soup. Then she makes you practice piano.",rep:4,joy:1,cash:-6,set:'okgood',later:['okafor1',4,7],s:"Broke Mrs. Okafor's window and owned up"},
 {tongue:{t:"Congratulate her on the breeze",r:"She laughs until she has to sit down. You still pay half.",rep:6,joy:5,cash:-3,set:'okgood',later:['okafor1',4,7]},
  tinker:{t:"Fix it yourself",r:"The new one opens smoother than the old one did. She tells the entire building.",iq:6,rep:8,set:'okgood',later:['okafor1',4,7]},
  hands:{t:"Catch the second ball",r:"{F} threw another one. You catch it an inch from the other window. Mrs. Okafor saw all of it. She claps.",rep:6,joy:5,cash:-4,set:'okgood',later:['okafor1',4,7]}});
ev('cardgood',8,12,'school',"Report card. It's the good kind.",
 {t:"Put it on the fridge",r:"{P} moves the pizza menu for it. That's love.",fam:7,joy:5},
 {t:"Keep it quiet",r:"You don't need them to know. You just need to know.",iq:4,joy:3},
 {hustle:{t:"Bill {P} per A",r:"{P} pays. Slowly. In coins.",cash:20,fam:-1,joy:3}},{need:{iq:58}});
ev('cardbad',8,14,'school',"Report card. {T} wrote that you “treat homework as a rumor.”",
 {t:"Hand it over",r:"A long talk at the kitchen table. Then help with fractions. It works, a little.",iq:7,fam:3,joy:-3},
 {t:"Turn the D into a B",odds:.45,by:'iq',k:'sneak',win:{r:"It's beautiful work. If only they graded this.",heat:4,joy:4},lose:{r:"You used a different color pen. A very different color.",heat:9,fam:-8,joy:-4}},
 {tongue:{t:"Present it as growth",r:"With a chart. {P} ends up apologizing to you. Nobody knows how.",fam:4,rep:4,iq:2},
  heart:{t:"Admit you're struggling",r:"{P} sits down. “Me too, sometimes.” You start doing homework together.",iq:8,fam:9}},{max:{iq:46}});
ev('fair',8,12,'school',"Science fair. You need a project by tomorrow.",
 {t:"The volcano",r:"There are nine volcanoes. Yours is the fourth best.",iq:3,joy:1},
 {t:"“Which soda eats paint?”",odds:.5,by:'iq',win:{r:"All of them. Second prize, and nobody drinks soda for a month.",iq:7,rep:7,s:"Proved that soda eats paint"},lose:{r:"It eats the table, too. And the judge's sleeve.",iq:3,rep:-3,heat:5}},
 {tinker:{t:"Build a robot arm",r:"It shakes hands with the principal and won't let go. First prize.",iq:9,rep:9,s:"Won the science fair with a robot that wouldn't let go"},
  photo:{t:"Quote the textbook, all of it",r:"The judges give you a ribbon so that you'll stop.",iq:7,rep:3}});
ev('tryout',8,12,'sport',"Soccer tryouts. The coach asks what position you play.",
 {t:"“Bench”",r:"You bring orange slices and excellent commentary.",joy:3,rep:2},
 {t:"“Striker”",odds:.5,by:'hp',k:'body',win:{r:"You score off your face. A goal is a goal. You're on the team.",hp:6,rep:8,joy:6,set:'team',s:"Made the soccer team with a goal off your face"},lose:{r:"You run very fast in the wrong direction. The other team thanks you.",hp:3,rep:-4,joy:-3}},
 {hands:{t:"Go in goal",r:"Nothing gets past you. Not even a bird.",hp:6,rep:9,joy:5,set:'team',s:"Became the goalkeeper nobody could beat"},
  fuse:{t:"Argue with the referee",r:"It's tryouts. There's no referee. It's a dad. He quits.",rep:5,heat:3,joy:3}});
ev('play',8,13,'stage',"The school play is casting. They need a lead, and they need a tree.",
 {t:"Tree number two",r:"You are so still that a bird lands on you. Real applause.",joy:4,rep:3},
 {t:"Try for the lead",odds:.5,by:'rep',k:'show',win:{r:"You forget one line and invent a better one. {T} cries.",rep:11,joy:9,set:'lead',s:"Played the lead and improved the ending"},lose:{r:"You forget one line. Then all of them. You sing the bus schedule instead.",rep:-3,joy:-3,iq:2}},
 {clown:{t:"Play the tree for laughs",r:"They write the tree a song. The tree is now the lead.",rep:12,joy:9,set:'lead',s:"Turned Tree Number Two into the star of the show"},
  photo:{t:"Learn every part",r:"Three kids get sick. You play all of them, including the horse.",rep:10,iq:4,set:'lead'},
  brave:{t:"Do your own stunts",r:"There weren't any stunts in “Our Town.” There are now.",rep:12,joy:8,hp:-2,set:'lead',s:"Added stunts to a very quiet play"}});
ev('trip',8,12,'people',"{F} says they're “busy” the day of the class trip. You know it's about the money.",
 {t:"Say nothing",r:"You bring {F} a magnet. {F} says thanks. It's a quiet week.",fr:-4,iq:1},
 {t:"Split your savings",r:"You sit together on the bus. {F} says “I'll pay you back.” You say “for what?”",cash:-22,fr:15,joy:6,set:'loan',later:['loan2',4,8],s:"Paid for {F}'s class trip"},
 {tongue:{t:"Get the school to pay",r:"By lunch there's a fund. By Friday four kids are going who weren't.",fr:12,rep:10,s:"Talked the school into paying for four kids' trips"},
  heart:{t:"Skip it together",r:"You take the ferry back and forth all day for a dollar. Best trip ever.",fr:17,joy:8,cash:-2},
  brave:{t:"March into the office",r:"You ask why a museum costs money at all. They don't have an answer. {F} goes for free.",fr:13,rep:6}},{needcash:22});
ev('wallet',8,13,'street',"A wallet on the subway stairs. $140 inside, and an address.",
 {t:"Return it",r:"A woman in a gray suit counts it, then shakes your hand. “I don't forget things,” she says.",joy:4,rep:4,set:'walletgood',later:['wallet1',4,7],s:"Returned a wallet with $140 in it"},
 {t:"Keep the cash",r:"You mail back the empty wallet. That's something. Is that something?",cash:140,joy:-3,heat:4,set:'walletbad',later:['wallet2',4,7],k:'sneak'},
 {hustle:{t:"Return it for a reward",r:"She gives you forty dollars and a very careful look. “I'll be watching you,” she says. She smiles.",cash:40,rep:4,set:'walletgood',later:['wallet1',4,7]},
  eyes:{t:"Look at the photo inside",r:"It's her with the mayor. You return it by hand, to her office. She remembers your name.",rep:9,iq:4,set:'walletgood',later:['wallet1',3,6]}});
ev('layoff',7,13,'home',"{P} comes home at noon carrying a box of desk things.",
 {t:"Make dinner",r:"It's cereal, with candles. {P} laughs for the first time that day.",fam:12,joy:-1,set:'tight',later:['heatoff',1,2],s:"Made candlelit cereal the day {P} lost the job"},
 {t:"Offer your savings",r:"{P} won't take it. {P} keeps the jar on the dresser and looks at it every day.",fam:14,joy:-2,set:'tight',later:['heatoff',1,2],s:"Offered {P} your whole piggy bank"},
 {heart:{t:"Just sit there",r:"You sit on the stairs together until the streetlights come on. It's enough.",fam:16,joy:2,set:'tight',later:['heatoff',1,2]},
  hustle:{t:"Write {P} a résumé",r:"You put “good at spiders” under skills. {P} leaves it in.",fam:12,iq:4,set:'tight',later:['newjob',1,1]}},{if:'!tight',w:.7});
ev('stray',7,12,'pets',"A dog has followed you for nine blocks. It's sitting on your foot.",
 {t:"Walk it to the shelter",r:"It gets adopted that same day by a fire station. You visit.",joy:4,rep:4},
 {t:"Beg to keep it",odds:.6,by:'fam',win:{r:"“Fine,” says {P}. “But I'm not walking it.” {P} walks it every day. You name it {D}.",joy:13,fam:3,hp:3,set:'dog',later:['dogold',7,9],s:"Brought home a dog named {D}"},lose:{r:"The lease says no dogs. You read it twice. The upstairs neighbor takes it, and you get visits.",joy:-4,fam:-2}},
 {heart:{t:"Tell {P} its whole life story",r:"You invent all of it. {P} is crying by chapter two. The dog stays. Its name is {D}.",joy:14,fam:5,set:'dog',later:['dogold',7,9],s:"Brought home a dog named {D}"},
  ice:{t:"“This is my dog”",r:"You say it like it's always been true. {P} checks old photos, confused. The dog stays. It's {D}.",joy:13,set:'dog',later:['dogold',7,9],s:"Convinced {P} that you'd always had a dog"}},{if:'!pet'});
ev('dentist',7,11,'doc',"“This won't hurt a bit,” says Dr. Bell, the dentist.",
 {t:"Trust him",r:"It hurts a bit. You get a very small yo-yo.",hp:5,joy:-1},
 {t:"Bite him",r:"He still has the mark. He still respects you.",hp:-2,joy:6,heat:5,set:'biter',later:['dentist2',6,9],s:"Bit the dentist"},
 {ice:{t:"“I know, Dr. Bell”",r:"You say it so calmly that he double-checks everything. Best cleaning in the city.",hp:8,rep:3},
  clown:{t:"Talk with his hands in there",r:"He laughs, drops the tool and gives you the big yo-yo.",hp:4,joy:7}});
ev('bee',8,12,'stage',"Spelling bee, final round. Your word is “bureaucracy.”",
 {t:"Ask for it in a sentence",r:"“Your bureaucracy is slow.” Doesn't help. Third place.",iq:4,rep:3},
 {t:"Go for it",odds:.45,by:'iq',k:'show',win:{r:"You get it. So does the hall. {R} throws a chair, or at least looks at one.",iq:6,rep:10,riv:-4,joy:7,s:"Spelled “bureaucracy” in front of 300 people"},lose:{r:"B-Y-O-O. You stop. Everybody stops. Someone coughs.",iq:2,joy:-5,rep:-2}},
 {photo:{t:"Picture the page",r:"Page 88, left side, third word down. You spell it backwards for fun.",iq:9,rep:12,joy:7,s:"Spelled “bureaucracy” backwards, for fun"},
  tongue:{t:"Accuse the word of being French",r:"The judges argue for an hour. You're declared co-champion.",rep:9,iq:3}});
ev('chess',9,14,'park',"The old man who plays chess in the park says the loser buys lunch.",
 {t:"Watch and learn",r:"He explains every move to you as if you'd asked. By summer, you're asking.",iq:8,joy:2},
 {t:"Sit down",odds:.35,by:'iq',win:{r:"You win by accident. He buys lunch and demands a rematch every week until you're grown.",iq:8,rep:8,joy:7,set:'chess',s:"Beat the old man at chess in the park"},lose:{r:"Four moves. Lunch is six dollars. Honestly, it's worth it.",iq:6,cash:-6}},
 {eyes:{t:"“You always move left”",r:"He stares at the board. He stares at you. “Thirty years,” he whispers. “Thirty years.”",iq:7,rep:9,set:'chess',s:"Found the flaw in a thirty-year chess streak"},
  hustle:{t:"Bet on the next guy",r:"You take a cut from the crowd. The old man notices, and nods.",cash:22,iq:4,heat:3},
  ice:{t:"Take nine minutes per move",r:"He sweats through his hat. It's a draw. He hasn't had a draw since 1987.",iq:6,rep:7,set:'chess'}});
ev('sleepover',8,12,'night',"Sleepover at {F}'s. It's 2 a.m., and {F} says the attic is haunted.",
 {t:"Go to sleep",r:"Neither of you sleeps. Neither of you admits it.",hp:2,fr:4},
 {t:"Go up there",r:"It's a raccoon. It's holding a wedding photo. You all scream, including the raccoon.",joy:9,fr:9,s:"Met a raccoon in {F}'s attic at 2 a.m."},
 {brave:{t:"Go up there alone",r:"You come down twenty minutes later and only say, “He's fine.” {F} never asks again.",rep:7,fr:8,joy:5},
  clown:{t:"Be the ghost",r:"{F}'s dad hits the light switch, the lamp and the floor. You're invited back, somehow.",joy:9,fr:7,heat:2}});
ev('grandpa',8,14,'home',"Holiday dinner. Grandpa's chair is empty for the first time.",
 {t:"Sit in it",r:"Nobody says anything. {P} passes you the good potatoes, like he used to get.",fam:9,joy:-2,s:"Sat in Grandpa's chair"},
 {t:"Tell his worst joke",r:"It's the one about the horse. Everybody groans, and then nobody can stop laughing.",fam:11,joy:2,s:"Told Grandpa's worst joke at his empty chair"},
 {heart:{t:"Set his place anyway",r:"With the crooked fork he liked. You do it every year after that.",fam:14,joy:1,s:"Kept a place set for Grandpa"},
  photo:{t:"Do his whole toast",r:"Word for word, pauses and all. {P} has to leave the room, and comes back smiling.",fam:14,rep:3}});
ev('museum',8,13,'hall',"Museum trip. The sign says DO NOT TOUCH.",
 {t:"Don't touch",r:"You read the whole plaque. A guard almost smiles.",iq:6,rep:1},
 {t:"Touch",r:"An alarm. A gate. Four guards. A small crowd that will never forget you.",joy:6,heat:7,rep:5,s:"Set off every alarm in the museum"},
 {eyes:{t:"“That one's a fake”",r:"The guide laughs. The curator doesn't. By Monday it's off the wall.",iq:8,rep:11,s:"Spotted a fake painting on a school trip"},
  ice:{t:"Give the tour yourself",r:"You make up everything. You get a tip.",cash:7,rep:7,joy:5},
  hands:{t:"Catch the vase",r:"Somebody else touched it. You caught it. It's 2,100 years old, and it's still 2,100 years old.",rep:13,joy:7,s:"Caught a 2,100-year-old vase one-handed"}});

/* ---------- 11 TO 13 ---------- */
ev('candy',10,13,'school',"The school banned candy. Demand has never been higher.",
 {t:"Pack an apple",r:"Nobody has ever offered you a dollar for an apple.",hp:4,iq:1},
 {t:"Import candy",odds:.6,by:'iq',k:'sneak',win:{r:"You clear sixty dollars and get a nickname. The nickname is “The Pharmacy.”",cash:60,heat:8,rep:8,set:'candy',later:['candy2',1,2],s:"Ran the candy trade in middle school"},lose:{r:"Your backpack rips in assembly. Four hundred gummy bears. Nobody breathes.",heat:14,cash:-15,rep:5,s:"Dropped 400 gummy bears in front of the principal"}},
 {hustle:{t:"Sell the map, not the candy",r:"You sell directions to a shop two blocks away. Perfectly legal. You checked.",cash:45,iq:6,rep:4,s:"Found a legal way to sell banned candy"},
  tongue:{t:"Get the ban lifted",r:"You bring a pie chart. It's a real pie. The ban lasts nine days.",rep:12,joy:5,s:"Overturned the candy ban with a pie chart"},
  hands:{t:"Hide it up your sleeves",r:"You shake the principal's hand with nine caramels in each sleeve. Perfect year.",cash:55,heat:5,rep:7,s:"Ran the candy trade out of your sleeves"}});
ev('vest',10,13,'school',"They gave you the hall monitor vest. You feel something change inside you.",
 {t:"Be fair",r:"You wave the little kids through. They salute you now.",rep:7,iq:1},
 {t:"Accept tips",r:"Three quarters and half a granola bar. It's not about the granola bar.",cash:14,heat:8,rep:-1,joy:3,k:'sneak'},
 {ice:{t:"Say nothing. Just stand there",r:"Nobody runs in that hallway again. Teachers walk slower too.",rep:9,joy:3},
  tongue:{t:"Write a hall constitution",r:"Eleven articles. The left-side walkers call it a landmark.",rep:9,iq:5,s:"Wrote a constitution for a hallway"}});
ev('viral',11,16,'street',"You fell down the subway stairs with a cake. Somebody filmed it.",
 {t:"Hide for a week",r:"It passes. Everything passes. The cake didn't.",joy:-5,rep:-3},
 {t:"Post the remix",r:"Two million views. A bakery sends you a new cake and a helmet.",rep:12,joy:6,set:'viral',later:['viral2',1,3],k:'show',s:"Went viral falling down the stairs with a cake"},
 {clown:{t:"Do it again, on purpose",r:"Better angle, bigger cake. The city paper calls it “fearless.”",rep:15,joy:8,hp:-3,set:'viral',later:['viral2',1,3],s:"Fell down the stairs with a cake. Twice."},
  fuse:{t:"Find who filmed it",r:"It's a tourist. He's so sorry. He buys you a phone.",cash:40,heat:4,joy:3}});
ev('blame',10,14,'school',"{T} thinks you flooded the gym. It was {F}.",
 {t:"Take the blame",r:"Two weeks of detention. {F} waits outside every single day.",fr:16,heat:9,rep:-3,set:'tookblame',later:['blame2',2,4],s:"Took the blame for {F}"},
 {t:"Tell the truth",r:"{F} gets a week. Lunch is quiet for a month.",fr:-15,rep:3,iq:2,set:'told',later:['told2',2,4]},
 {tongue:{t:"Blame the pipes",r:"You talk about water pressure for ten minutes. {T} files a report about the pipes.",fr:12,rep:5,iq:3},
  ice:{t:"Say “Prove it”",r:"{T} can't. {T} knows. You know. {F} knows. Everybody knows.",fr:11,rep:6,heat:6},
  heart:{t:"Get {F} to say it",r:"{F} walks up on their own, shaking. Three days for {F}, and {T} trusts you both forever.",fr:9,rep:8}});
ev('stairwell',10,14,'people',"You find {R} eating lunch alone in the stairwell.",
 {t:"Keep walking",r:"{R} saw you see. Nobody mentions it.",riv:-4,joy:-2},
 {t:"Sit down",r:"You don't talk. {R} gives you a chip. It's a pretty big chip.",riv:22,joy:4,set:'rivalpal',later:['rival2',2,5],s:"Shared a stairwell lunch with {R}"},
 {heart:{t:"“Rough day?”",r:"{R}'s parents are splitting up. You miss the bell. You don't care.",riv:30,joy:4,set:'rivalpal',later:['rival2',2,5],s:"Was there for {R} when nobody else was"},
  clown:{t:"Slide down the banister",r:"You hit the wall. {R} laughs before remembering not to.",riv:18,joy:6,hp:-2,set:'rivalpal',later:['rival2',2,5]},
  brave:{t:"“Eat with us”",r:"You walk {R} to your table in front of everyone. Nobody says one word. {F} passes the chips.",riv:26,rep:5,set:'rivalpal',later:['rival2',2,5],s:"Walked {R} to your lunch table"}});
ev('band',10,14,'stage',"Band class. Two instruments are left.",
 {t:"Triangle",r:"One note, in the second hour. You nail it. You NAIL it.",joy:4,rep:3},
 {t:"Drums",r:"You're loud and bad, and then loud and fine. The building holds a meeting about you.",joy:9,rep:5,fam:-3,set:'drums',later:['gig',2,4],s:"Took up the drums. The building noticed."},
 {hands:{t:"Both, at once",r:"People film it. The triangle solo gets its own applause.",joy:9,rep:9,set:'drums',later:['gig',2,4]},
  photo:{t:"Read all the sheet music",r:"You can hear it all in your head. You fix the trumpet part. The trumpets are furious.",iq:7,rep:4}});
ev('dance',11,14,'night',"The school dance. Everyone is standing against a wall.",
 {t:"Guard the snacks",r:"You and {F} rank every chip. It becomes a published list.",joy:5,fr:6},
 {t:"Dance first",r:"Nine terrible seconds alone. Then {F}. Then everybody.",joy:10,rep:9,fr:3,k:'show',s:"Was the first one on the dance floor"},
 {brave:{t:"Take over the music",r:"One tuba song. Nobody ever finds out why. Best night of the year.",rep:10,joy:8},
  clown:{t:"The worm",r:"It's more of a caterpillar. It doesn't matter. They lift you up.",rep:12,joy:9,hp:-1}});
ev('stocks',11,15,'school',"Your math teacher gives everyone a pretend $100 for the stock market game.",
 {t:"Spread it out",r:"You make $6, the most in class. It's a hard year.",iq:7,joy:1},
 {t:"All in on pickles",odds:.35,by:'iq',win:{r:"PICKLES. UP 900 PERCENT. {T} quietly asks you for advice.",iq:6,rep:10,joy:9,s:"Made 900 percent on pickles"},lose:{r:"There was a pickle recall. You study the word “recall.”",iq:6,joy:-3}},
 {eyes:{t:"Read the fine print",r:"The game never says you can't lend money. You own the class by March.",iq:9,cash:12,rep:3},
  hustle:{t:"Start a fund",r:"Kids give you their pretend money. You give them pretend newsletters. You all win.",iq:6,rep:8}});
ev('project',11,16,'school',"Group project. It's you, {R}, and two kids who've never spoken.",
 {t:"Do it all yourself",r:"An A. Four names on it. You remember that.",iq:7,joy:-5},
 {t:"Split it evenly",r:"{R}'s part is... good? You don't tell {R}. {R} can tell.",iq:4,riv:9,rep:2},
 {tongue:{t:"Run it like a boss",r:"Deadlines, snacks, a slogan. The two quiet kids speak. They're hilarious.",rep:9,iq:4,riv:5},
  fuse:{t:"Give one speech",r:"It has the word “UNACCEPTABLE” in it three times. Everything is done by Thursday.",iq:5,rep:4,riv:-5}});
ev('oldphone',11,14,'home',"You finally get a phone. It's {P}'s old one. It's shaped like a brick.",
 {t:"Be grateful",r:"It's never died and never will. It outlives four of {F}'s phones.",fam:7,joy:2},
 {t:"“Everyone else has...”",r:"You hear yourself. You hear it all night.",fam:-6,joy:-2,iq:2},
 {tinker:{t:"Open it up",r:"New screen, new battery, one mystery button. It's better than new. Don't press the button.",iq:8,joy:7,k:'tech'},
  hustle:{t:"Call it vintage",r:"By Friday three kids want one. {P} has a whole drawer of them.",cash:48,rep:6}});
ev('fight',11,15,'street',"{R} is waiting by the gate with half the school watching.",
 {t:"Take the other exit",r:"You get home early. You hear about how you “ran” until June.",rep:-6,hp:1,joy:-3},
 {t:"Walk up",r:"You stand there, nose to nose. Neither of you knows what comes next. It starts to rain.",rep:7,riv:-3,joy:1},
 {fuse:{t:"Swing",r:"You both land one, and you both sit in the same office holding the same bag of ice.",rep:7,hp:-9,heat:12,riv:6,s:"Fought {R} at the school gate"},
  tongue:{t:"“Who's selling tickets?”",r:"You point out that somebody actually is. You and {R} go and ask for a cut.",rep:11,cash:12,riv:10},
  ice:{t:"Check your watch",r:"“I've got four minutes.” {R} laughs. It's over. It was over at “four.”",rep:12,riv:6},
  brave:{t:"Hold out your hand",r:"The whole crowd goes “ohhh.” {R} shakes it. It's the scariest thing either of you has done.",rep:10,riv:14,s:"Offered {R} a handshake at the school gate"}});
ev('heritage',11,16,'home',"{S} wants to tell you a secret, but you have to promise not to tell {P}.",
 {t:"Promise",r:"{S} failed math and has been hiding it in the freezer. You help move it somewhere drier.",fam:4,heat:2,joy:3},
 {t:"“Don't tell me”",r:"{S} tells the dog across the street instead. You feel bad about it.",fam:-4,iq:1},
 {heart:{t:"“Is it bad or just heavy?”",r:"It's just heavy. By dinner, {S} tells {P} alone.",fam:12,joy:3},
  eyes:{t:"“It's in the freezer”",r:"{S} is horrified. “How long have you KNOWN?”",iq:5,fam:4,joy:4}},{if:'sib'});

/* ---------- 14 TO 15 ---------- */
ev('job1',14,16,'shop',"The bakery on the corner needs weekend help. Your shift starts at 5 a.m.",
 {t:"Sleep in",r:"You dream about bread.",hp:4,joy:3},
 {t:"Take it",r:"You smell amazing and you're tired all the time. The first paycheck goes on the wall.",cash:220,hp:-4,rep:4,set:'bakery',later:['boss',1,2],s:"First job: the bakery, 5 a.m."},
 {hustle:{t:"Sell yesterday's bread",r:"“Rustic,” you call it. The owner gives you a raise and a worried look.",cash:320,rep:5,set:'bakery',later:['boss',1,2],s:"Got a raise for the word “rustic”"},
  hands:{t:"Learn the dough",r:"The owner watches you braid a loaf. “Who taught you that?” Nobody did.",cash:240,joy:6,rep:4,set:'bakery',later:['boss',1,2]},
  eyes:{t:"Notice the register",r:"It's been short twelve dollars every Tuesday for a year. You find out why. It's a raccoon.",cash:290,rep:7,iq:3,set:'bakery',later:['boss',1,2],s:"Caught a raccoon robbing the bakery"}});
ev('answers',14,17,'school',"Somebody's selling the chemistry final for forty dollars.",
 {t:"Walk away",r:"You study. You get a B, and it's your B.",iq:7,joy:1},
 {t:"Buy it",odds:.5,by:'iq',k:'sneak',win:{r:"A-plus. You sleep badly for a week, but you sleep on an A-plus.",cash:-40,rep:3,heat:8,iq:-3,joy:-2},lose:{r:"It's last year's final. You answer every question perfectly and wrong.",cash:-40,heat:14,rep:-7,s:"Bought the wrong final exam"}},
 {eyes:{t:"“That's last year's”",r:"The seller goes pale. You've just saved nine people forty dollars each.",rep:11,iq:4},
  hustle:{t:"Sell study groups instead",r:"Same forty dollars, and everyone passes. {T} buys you a coffee.",cash:80,iq:5,rep:7}},{needcash:40});
ev('library',13,16,'hall',"The city wants to close your library and put up a parking garage.",
 {t:"Sign the petition",r:"Your name is number 212. It's a good number.",rep:3,iq:2},
 {t:"Chain yourself to the book return",r:"You make the evening news. {P} brings you a sandwich and a blanket. The library stays open.",rep:14,heat:7,joy:6,fam:3,set:'library',later:['library2',1,3],s:"Chained yourself to a library to save it"},
 {tongue:{t:"Speak at the meeting",r:"Two minutes, no notes. The room stands up. A councilman puts down his phone.",rep:16,iq:4,set:'library',later:['library2',1,3],s:"Saved the library with a two-minute speech"},
  photo:{t:"Read them the budget",r:"Page 41. The garage loses money. Nobody else had read page 41.",rep:12,iq:7,set:'library',later:['library2',1,3],s:"Saved the library because you read page 41"},
  brave:{t:"Climb the crane",r:"You sit up there with a book until they turn the engine off. It takes nine hours. It's a good book.",rep:16,heat:9,joy:7,set:'library',later:['library2',1,3],s:"Read a whole book on top of a crane to save a library"}});
ev('party',14,17,'night',"{P} is away until Sunday. {F} says the word “party.”",
 {t:"Five friends, one pizza",r:"It's perfect. You even vacuum.",joy:7,fr:6},
 {t:"“Tell everyone”",odds:.4,by:'rep',win:{r:"Two hundred people and not one broken lamp. They'll talk about it for years.",rep:14,joy:10,heat:4,s:"Threw a party for 200 and broke nothing"},lose:{r:"Two hundred people. One lamp. One ceiling. One {P}, home early.",rep:8,heat:10,fam:-14,cash:-60,s:"Threw a party that lost a ceiling"}},
 {ice:{t:"Charge at the door",r:"“Five dollars, shoes off.” It's the cleanest party in history.",cash:110,rep:9,joy:5},
  heart:{t:"Invite the neighbors",r:"Mrs. Okafor wins at cards. Nobody calls the police, because everybody's here.",rep:9,joy:9,fam:3},
  brave:{t:"Move it to the roof",r:"No lamps. No ceilings. Just the sky and two hundred people who'll never forget it.",rep:14,joy:11,heat:3,s:"Threw a rooftop party for 200"},
  eyes:{t:"Hide the good lamp first",r:"You also hide the vase, the photos and {P}'s chair. {P} never finds out. {P} is a bit suspicious of how clean it is.",rep:9,joy:9}});
ev('drift',14,16,'people',"{F} has new friends, new shoes and a new laugh.",
 {t:"Give it space",r:"Some weeks {F} calls. Some weeks {F} doesn't. You both feel it.",fr:-10,joy:-3},
 {t:"Show up anyway",r:"You bring a ketchup sandwich. {F} looks at it, and the old laugh comes back.",fr:15,joy:6,s:"Won {F} back with a ketchup sandwich"},
 {heart:{t:"Say you miss them",r:"“...I miss you too, idiot.” That's all it took.",fr:19,joy:7},
  clown:{t:"Copy the new laugh",r:"You do it perfectly. There's a silence. Then the real one, for ten minutes.",fr:16,joy:9},
  brave:{t:"Sit down with the new friends",r:"You bring your own chair. By dessert they're your friends too. {F} looks so relieved.",fr:15,rep:7}});
ev('email',13,17,'home',"An email says you've won a boat.",
 {t:"Delete it",r:"Somewhere, a boat goes unclaimed.",iq:4},
 {t:"“I'd like my boat”",odds:.15,by:'rep',win:{r:"It's real. It's eleven feet long. It's in a parking spot in front of your building.",rep:12,joy:14,cash:150,set:'boat',s:"Actually won a boat from an email"},lose:{r:"They'd like your bank details. You'd like your thirty dollars back.",cash:-30,iq:5,joy:-3}},
 {hustle:{t:"Make them a counter-offer",r:"After six emails, the scammer sends YOU twenty dollars to stop.",cash:20,joy:9,rep:3,s:"Made money off an email scammer"},
  tinker:{t:"Trace it",r:"It goes to a man named Doug. You send Doug a boat catalog every week.",iq:8,joy:7,k:'tech'},
  eyes:{t:"Spot the typo",r:"“Dear Winer.” You send it back with corrections in red. They apologize for the grammar.",iq:6,joy:6}});
ev('mirror',13,16,'home',"You catch yourself in the mirror. Everything is a different size than last week.",
 {t:"Wear a hoodie",r:"You live in it. It becomes your skin. {P} washes it at night, like a burglar.",joy:1,set:'hoodie'},
 {t:"Own it",r:"New walk. New voice, about half the time. People notice.",rep:6,joy:5},
 {clown:{t:"Name your voice crack",r:"It's called Terrence. Terrence has fans.",rep:8,joy:7},
  heart:{t:"Ask {P} if it was like this",r:"{P} gets out The Photo. You laugh until your stomach hurts. You feel completely fine.",fam:9,joy:7}});
ev('lunchlady',13,16,'school',"The school is firing Ms. Pearl, who has run the cafeteria for thirty years.",
 {t:"Write her a card",r:"She keeps it in her apron. You get extra fries until the end.",joy:3,rep:2,hp:-1},
 {t:"Organize a walkout",odds:.55,by:'rep',win:{r:"Eight hundred kids on the front lawn, chanting “PEARL.” She's back by Monday.",rep:15,heat:5,joy:8,s:"Led a walkout that saved Ms. Pearl's job"},lose:{r:"Four kids walk out. It rains. One of them just had to go to the dentist.",rep:-3,heat:6,joy:-3}},
 {tongue:{t:"Invite the newspaper to lunch",r:"The headline is “30 YEARS OF FRIES.” The school changes its mind by Tuesday.",rep:14,joy:6,s:"Saved Ms. Pearl with a newspaper and a plate of fries"},
  photo:{t:"Find the rule",r:"Handbook, page 9. They needed ninety days' notice. She's back, with back pay.",rep:11,iq:6},
  fuse:{t:"Yell at the school board",r:"You weren't on the agenda. You are now. So is Ms. Pearl. She's back on Monday.",rep:12,heat:6,s:"Yelled a lunch lady back into her job"}});

/* ---------- 16 TO 17 ---------- */
ev('drive',16,17,'street',"Driving test. The examiner is already holding the door handle.",
 {t:"Take it slow",odds:.7,by:'iq',win:{r:"You park on the first try. He lets go of the handle. He's smiling. You both are.",joy:9,rep:4,set:'license',s:"Passed your driving test"},lose:{r:"You're passed by a bicycle, a jogger and a parade. Try again next month.",joy:-4,rep:-2}},
 {t:"Show him what you've got",odds:.35,by:'hp',k:'show',win:{r:"He gets out, breathes in and signs the paper. “Never do that again. That was incredible.”",joy:12,rep:9,set:'license',s:"Passed your driving test with style"},lose:{r:"The hydrant came out of nowhere. It's been there since 1931.",hp:-6,cash:-80,heat:6,s:"Hit a hydrant during your driving test"}},
 {ice:{t:"Turn on some jazz",r:"You drive like it's a Sunday. He forgets he's testing you. You drop him at home.",joy:10,rep:6,set:'license',s:"Passed your driving test so smoothly the examiner fell asleep"},
  hands:{t:"One smooth parallel park",r:"One hand, one try, four inches from the curb. He gets out and measures it.",joy:11,rep:7,set:'license',s:"Passed your driving test with a perfect parallel park"}});
ev('car',16,17,'street',"Uncle Ray will sell you a car that “mostly goes.” Three hundred dollars.",
 {t:"Take the bus",r:"You know every driver by name. You read forty books this year.",iq:5,joy:1},
 {t:"Buy it",r:"It's brown. It has one door that works. It's freedom.",cash:-300,joy:13,rep:6,set:'car',s:"Bought Uncle Ray's car. It mostly went."},
 {tinker:{t:"Buy it and fix it",r:"New belt, new pump, and the horn plays a song now. Ray wants it back.",cash:-300,iq:7,joy:13,rep:9,set:'car',s:"Rebuilt Uncle Ray's car from the wheels up"},
  hustle:{t:"“I'll give you sixty”",r:"He's family. He's also desperate. Eighty.",cash:-80,joy:11,set:'car',s:"Talked Uncle Ray down to eighty dollars"}},{needcash:300});
ev('bigtest',16,17,'school',"The Big Test is tomorrow. Everyone says it decides your entire future.",
 {t:"Get some sleep",odds:.55,by:'iq',win:{r:"Rested, calm, lethal. You finish early and draw a horse.",iq:9,rep:4,joy:5,set:'tested',s:"Crushed the Big Test on eight hours of sleep"},lose:{r:"You're rested enough to understand exactly how badly it's going.",iq:2,joy:-6}},
 {t:"All-nighter",odds:.4,by:'iq',win:{r:"You remember everything until noon, and then nothing, ever again. Good enough.",iq:11,hp:-5,set:'tested',s:"Crushed the Big Test on eleven coffees"},lose:{r:"You fall asleep on question six. Your cheek fills in a whole row. Two are right.",iq:2,hp:-6,joy:-6}},
 {photo:{t:"You've already read it all",r:"You close your eyes and turn pages. The proctor thinks you're praying.",iq:12,rep:7,joy:5,set:'tested',s:"Got a near-perfect score on the Big Test"},
  ice:{t:"It's just paper",r:"The whole room is sweating. You ask to borrow a sharpener.",iq:9,joy:6,set:'tested',s:"Took the Big Test like it was a menu"},
  fuse:{t:"Fight question nine",r:"You write “THIS QUESTION IS WRONG” and prove it. It is. Everybody gets the points. You're a legend.",iq:8,rep:12,set:'tested',s:"Proved the Big Test wrong"}});
ev('counselor',16,17,'school',"The guidance counselor asks what you want to be. He's holding a pamphlet about dentistry.",
 {t:"“...A dentist”",r:"He's so happy. You leave with nine pamphlets.",rep:3,joy:-3,k:'lie',truth:{r:"“Not that.” He puts the pamphlet down. “Finally,” he says. “Somebody honest.”",rep:5,joy:5,iq:3}},
 {t:"Tell him the real dream",r:"“{A}.” He takes off his glasses. “Then we'd better get started.”",iq:4,joy:7,boost:.2,s:"Told a stranger the real dream out loud"},
 {tongue:{t:"Ask what HE wanted to be",r:"A drummer. He quits in the spring. You get a postcard from the tour.",rep:7,joy:8},
  fuse:{t:"Eat the pamphlet",r:"You hold eye contact the whole time.",rep:6,hp:-2,joy:6},
  eyes:{t:"Look at his desk",r:"There's a photo of a band. You ask about it. You talk for two hours, and he makes three calls for you.",rep:6,iq:4,boost:.2}});
ev('hospital',14,17,'doc',"The phone rings in third period. {P} is in the hospital.",
 {t:"Stay by the bed",r:"Four nights in a plastic chair. {P} wakes up and says, “You look terrible.” You've never been so happy.",fam:17,iq:-3,hp:-3,joy:2,s:"Slept in a hospital chair until {P} woke up"},
 {t:"Run the house",r:"Bills, laundry, soup. {P} comes home to a clean kitchen and has to sit down.",fam:14,iq:3,joy:-1,cash:-30,s:"Ran the whole house while {P} got better"},
 {heart:{t:"Learn every nurse's name",r:"By day three they're bringing you dinner. {P} gets the room with the view.",fam:17,rep:7,s:"Knew every nurse's name by day three"},
  clown:{t:"Do the voices",r:"{P} laughs so hard that a machine beeps. A nurse asks you to do the other rooms.",fam:15,joy:8,rep:6}},{w:.8});
ev('prank',16,17,'school',"Senior prank. The committee, meaning {F}, wants your vote.",
 {t:"Balloons",r:"Four thousand of them. The principal sits in his office, quietly happy.",joy:6,rep:4,fr:3},
 {t:"Principal's car, on the roof",odds:.45,by:'iq',k:'sneak',win:{r:"In pieces, up the stairs, rebuilt by sunrise. The engine's warm. Nobody saw a thing.",rep:16,joy:12,heat:6,fr:6,s:"Put the principal's car on the roof"},lose:{r:"You get as far as the second floor. It's still there. They've made it a reading nook.",rep:9,heat:15,cash:-90,s:"Got the principal's car stuck on the second floor"}},
 {tinker:{t:"Rewire the bell",r:"It plays a saxophone solo at 2:14 every day. They never find out how. It still does it.",rep:13,iq:6,joy:9,s:"Taught the school bell the saxophone"},
  tongue:{t:"Get the principal to help",r:"Whose car is on the roof? The vice principal's.",rep:15,joy:10,s:"Talked the principal into the senior prank"},
  hands:{t:"Four hundred garden gnomes",r:"One night, one ladder, no sound. They're all facing the principal's window.",rep:14,joy:11,heat:3,s:"Surrounded the principal with 400 garden gnomes"}});
ev('scholar',17,17,'school',"There's one scholarship. It's down to you and {R}.",
 {t:"Give it everything",odds:.45,by:'iq',win:{r:"They call your name. {R} claps first. It costs {R} something to do that.",iq:4,rep:11,joy:9,set:'scholar',s:"Beat {R} to the scholarship"},lose:{r:"They call {R}'s name. You clap first. It costs you something.",joy:-6,riv:8,iq:2}},
 {t:"Step aside",r:"{R} needs it more, and you both know it. {R} finds out in June, and calls.",riv:32,joy:4,rep:6,set:'stepaside',s:"Stepped aside so {R} could have the scholarship"},
 {tongue:{t:"Ask why there's only one",r:"The board looks at each other. By May, there are two.",rep:14,riv:20,iq:4,set:'scholar',s:"Turned one scholarship into two"},
  photo:{t:"Learn all ten years of essays",r:"You write the eleventh. It isn't close.",iq:7,rep:9,set:'scholar',s:"Won the scholarship by a mile"}},{need:{iq:55}});
ev('nightbus',15,17,'night',"Midnight on the bus. A man across from you is crying into a trumpet case.",
 {t:"Look at your shoes",r:"He gets off at Ninth. You think about him for years.",joy:-2,iq:1},
 {t:"“You okay?”",r:"He lost the gig. He plays you one song anyway. The driver takes the long way.",joy:10,rep:3,s:"Heard a trumpet played on the midnight bus"},
 {heart:{t:"Tell him to play",r:"The whole bus gets quiet. Somebody dances in the aisle. He gets off standing taller.",joy:12,rep:5,s:"Turned the midnight bus into a concert"},
  hustle:{t:"“Who's your agent?”",r:"Nobody. Until Tuesday. You get him four weddings and take ten percent.",cash:120,rep:6,iq:3},
  fuse:{t:"Go and yell at the club",r:"You bang on the door until the owner comes out. He listens. The man plays the late set.",joy:8,rep:8,heat:3,s:"Got a stranger his gig back at midnight"}});
ev('roof',17,17,'night',"Last week of summer. You and {F} are on the roof with two sodas and the whole city.",
 {t:"Promise to stay close",r:"You shake on it, spit and all, like you're five.",fr:12,joy:7,set:'promise',s:"Promised {F} you'd stay close"},
 {t:"Carve your names",r:"Bottom left of the water tower. If anybody asks, it was always there.",fr:10,joy:8,heat:2,s:"Carved your names into the water tower with {F}"},
 {heart:{t:"Say the thing",r:"“You're my favorite person.” {F} says “shut up” and doesn't look at you for a while. Best night of your life.",fr:18,joy:11,s:"Told {F} the truth on the roof"},
  clown:{t:"Do all eleven walks",r:"Even the last one. {F} laughs until someone yells from a window. Then they laugh too.",fr:14,joy:12}},{first:true});

/* ---------- WHAT COMES BACK: only dealt because of something you did ---------- */
ev('mural',9,14,'hall',"The city wants an artist for the wall by the station. Someone sent in a photo of your living room.",
 {t:"Turn it down",r:"You were one. But you frame the photo.",joy:3},
 {t:"Paint it",r:"Forty feet of color. Trains slow down to look. {P} waves at it every morning.",rep:14,joy:11,cash:60,s:"Painted the mural by the station"},
 {brave:{t:"Paint it at night, bigger",r:"By morning it covers the building next door too. Nobody complains. It's better.",rep:16,joy:12,heat:4,s:"Painted a mural one building too big"}},{only:true});
ev('elevator2',11,16,'night',"The elevator stops between floors. The light goes out. You hear a familiar “ding.”",
 {t:"“...Mr. Elevator?”",r:"The lights come on. The doors open on your floor. You never press a button in this building again.",joy:11,rep:2,s:"Mr. Elevator came back for you"},
 {t:"Press the alarm",r:"A repairman comes. “Weird,” he says. “It says it was waiting for someone.”",iq:4,joy:3},
 {heart:{t:"“I missed you”",r:"It plays your baby song through the little speaker. You cry in an elevator, happily.",joy:14,s:"Told an elevator you missed it"}},{only:true});
ev('pigeon2',8,15,'pets',"A pigeon lands on your sill with a gold ring in its beak. You know this pigeon.",
 {t:"Find the owner",r:"She'd lost it in the park. She cries, and hugs you, and then the pigeon.",rep:8,joy:6,cash:20,s:"A pigeon you fed at breakfast brought back a gold ring"},
 {t:"Finders keepers",r:"Ninety dollars at the pawn shop. The pigeon gets half a bagel. It seems fair to the pigeon.",cash:90,heat:4,s:"Went into business with a pigeon"},
 {hustle:{t:"Train more pigeons",r:"Six pigeons and one rule: only things people have already lost. You run a very odd lost-and-found.",cash:70,rep:7,joy:6}},{only:true});
ev('pigeon3',8,15,'pets',"There are forty pigeons on your fire escape. The one in front remembers you.",
 {t:"Apologize",r:"You say it out loud, with bread. They discuss it. They leave in order of height.",joy:6,rep:2,s:"Apologized to forty pigeons"},
 {t:"Close the curtains",r:"They're still there in the morning. They're on {P}'s car. They're on everything.",joy:-5,cash:-12},
 {fuse:{t:"Yell back",r:"You yell. They yell. A neighbor joins in. By noon there's a treaty.",rep:6,joy:5},
  ice:{t:"Stare",r:"Four hours. The front one bows. You own the block now.",rep:8,joy:6}},{only:true});
ev('biscuit2',11,17,'home',"There's scratching inside the wall. You open the vent. It's Captain Biscuit. He's enormous.",
 {t:"Return him to school",r:"{T} drops the chalk. “He'd be... nineteen.” Captain Biscuit gets a parade.",rep:11,joy:8,s:"Returned the class hamster, years late and huge"},
 {t:"Let him keep the walls",r:"You leave out a cracker every night. He was happy all along.",joy:8,hp:1,s:"Learned that Captain Biscuit had been in the walls for years"},
 {heart:{t:"“I looked for you”",r:"He climbs into your hand like no time has passed at all.",joy:13,s:"Got Captain Biscuit back"}},{only:true});
ev('sal1',10,17,'street',"It's pouring and you're miles from home. A truck with a jingle pulls up. “Get in, kid,” says Sal.",
 {t:"Get in",r:"He drives you home, with sprinkles. “Told you I'd remember,” he says.",joy:9,hp:3,s:"Sal the ice cream man never forgot your honesty"},
 {t:"Ask for a job instead",r:"“Thought you'd never ask.” You spend the summer handing out joy for nine dollars an hour.",cash:180,rep:7,joy:5,s:"Spent a summer on Sal's ice cream truck"},null,{only:true});
ev('sal2',10,17,'street',"There's one ice cream truck for twenty blocks, and it's 104 degrees. Sal looks at you. “Five dollars,” he says. “Plus interest.”",
 {t:"Pay him",r:"He gives you a cone and a receipt. The receipt says “GOOD.”",cash:-12,joy:5,un:'salbad',s:"Paid back the ice cream man, with interest"},
 {t:"Walk home hot",r:"The jingle follows you for eleven blocks.",hp:-5,joy:-4},
 {tongue:{t:"Ask how his mother is",r:"He stops. He tells you. It takes an hour. You both forget about the five dollars, until he winks.",joy:6,rep:4}},{only:true});
ev('okafor1',11,17,'people',"Mrs. Okafor is moving to live with her son. She's holding out a key.",
 {t:"Take the piano",r:"Six men and one very long afternoon. You play it badly, every night, for her.",joy:9,fam:-2,set:'piano',s:"Mrs. Okafor left you her piano"},
 {t:"Just help her pack",r:"In the last box there's a baseball. It has your name on it. She kept it.",joy:7,rep:5,cash:25,s:"Mrs. Okafor kept your baseball all those years"},
 {heart:{t:"Promise to write",r:"She writes back every month, always starting with “Dear window-breaker.”",joy:11,rep:3,s:"Still gets letters that start “Dear window-breaker”"}},{only:true});
ev('okafor2',10,16,'people',"Mrs. Okafor stops you on the stairs. She's holding a baseball with your name on it.",
 {t:"“Never seen it before”",r:"“{N},” she says, “it has your NAME on it.” She tells everybody. Everybody.",rep:-9,heat:4,k:'lie',truth:{r:"“...That's mine. I'm sorry.” She waits a while. “Three years,” she says. “Come in. There's soup.”",rep:4,joy:4,cash:-20}},
 {t:"Finally apologize",r:"“Three years,” she says. “I wanted to see how long.” You pay for the window. There's soup.",cash:-25,joy:4,rep:3,s:"Apologized for a window, three years late"},
 {heart:{t:"Hug her",r:"She's surprised. So are you. The soup's already on. It was always already on.",joy:8,rep:4}},{only:true});
ev('loan2',12,17,'people',"{F} knocks, out of breath, holding an envelope. “Told you I'd pay you back.”",
 {t:"Take it",r:"It's all there, in ones, plus a drawing of the two of you on the bus.",cash:22,fr:8,joy:6},
 {t:"“Spend it on both of us”",r:"Two tickets to the end of the line. You talk the whole way there and back.",fr:14,joy:9,s:"{F} paid you back, and you spent it together"},null,{only:true});
ev('wallet1',12,17,'hall',"A black car pulls up. It's the woman in the gray suit. She's running for mayor now.",
 {t:"Ask for advice",r:"“Return what isn't yours,” she says. “It's cheaper in the long run.” She gives you her card.",iq:5,rep:7,set:'contact',s:"The woman whose wallet you returned ran for mayor"},
 {t:"Ask for a job",r:"You hand out buttons, then you run the button table, then you're in the room.",rep:12,cash:90,set:'contact',s:"Worked on a mayor's campaign because of a wallet"},null,{only:true});
ev('wallet2',12,17,'hall',"There's a woman in a gray suit on every bus in town. She's running for mayor. You know that face.",
 {t:"Keep your head down",r:"She wins. Her first speech is about a wallet. You turn off the TV.",joy:-6,rep:-2,s:"Stole from the woman who became mayor"},
 {t:"Mail her the $140",r:"No name on it. A week later a note comes to your exact address. “Thank you, {N}.”",cash:-140,joy:6,iq:3,s:"Mailed $140 back to the mayor"},
 {ice:{t:"Shake her hand at a rally",r:"She holds it one second too long. “Have we met?” “No,” you say. She smiles. “Hm.”",rep:6,heat:5}},{only:true});
ev('heatoff',8,15,'home',"The heat's off this week. {P} calls it “camping.”",
 {t:"Play along",r:"Four blankets, one flashlight, hot dogs on the stove. It really is camping.",fam:12,hp:-3,joy:3,later:['newjob',1,1],s:"Went camping in the living room when the heat was off"},
 {t:"Take on odd jobs",r:"You leave thirty dollars in the coffee tin. {P} finds it and doesn't say anything for a while.",fam:13,joy:-1,hp:-2,later:['newjob',1,1],s:"Hid money in the coffee tin for {P}"},
 {tinker:{t:"Fix the old heater",r:"It coughs. It clanks. It's warm. The neighbors ask if you do house calls.",fam:12,iq:6,cash:20,later:['newjob',1,1]}},{only:true});
ev('newjob',9,16,'home',"{P} got the job! {P} is dancing in the kitchen. It's bad dancing.",
 {t:"Dance too",r:"It runs in the family. The downstairs neighbor hits the ceiling with a broom, in rhythm.",fam:9,joy:11,un:'tight',s:"Danced in the kitchen when {P} got the new job"},
 {t:"Order the big pizza",r:"The one with everything. You all eat it standing up.",fam:8,joy:10,hp:-1,un:'tight',s:"Ate the big pizza standing up when {P} got the new job"},null,{only:true});
ev('dogold',14,17,'pets',"{D} can't do the stairs anymore.",
 {t:"Carry {D}",r:"Every day, up and down four floors. {D} licks your ear on the third.",joy:4,hp:3,fam:3,s:"Carried {D} up the stairs every day"},
 {t:"Move your bed downstairs",r:"You sleep on the living room floor for a year. You'd do it for ten.",joy:6,hp:-2,s:"Moved downstairs so that {D} wouldn't be alone"},
 {tinker:{t:"Build an elevator",r:"A laundry basket and four pulleys. {D} rides it like royalty.",joy:9,iq:6,s:"Built {D} a private elevator"}},{only:true});
ev('dentist2',14,17,'doc',"Your new driving instructor walks in. He has a small scar on his thumb. It's Dr. Bell.",
 {t:"“...Hi, Dr. Bell”",r:"“I got out of teeth,” he says. “Because of a patient.” He doesn't look away.",joy:6,rep:2,s:"The dentist you bit became your driving instructor"},
 {t:"Pretend to be someone else",r:"“Open wide,” he says softly, and you do, automatically. He nods. “Thought so.”",joy:7,k:'lie',truth:{r:"“I'm the one who bit you.” He pulls over. You both laugh until the light changes twice.",joy:9,rep:3}},
 {clown:{t:"Bite the air",r:"He flinches into the horn. Then he can't stop laughing. You pass every lesson.",joy:10,rep:3}},{only:true});
ev('candy2',11,15,'school',"The principal has a photo, a gummy bear and an offer: name your supplier and walk free.",
 {t:"Name Gary",r:"Gary wasn't even involved. Gary will remember this.",heat:-6,rep:-9,joy:-3,k:'lie',truth:{r:"“It was all me.” The principal leans back. “...All of it? You're a CHILD.” He's impressed. Two days.",heat:3,rep:9}},
 {t:"“I work alone”",r:"Three days' suspension. The hallway parts for you when you come back.",heat:10,rep:12,s:"Took a suspension and named no names"},
 {hustle:{t:"“Who's your supplier?”",r:"There's a chocolate bar in his desk. You both look at it. You leave with a contract.",cash:55,rep:8,heat:-4,s:"Became the principal's candy supplier"},
  ice:{t:"Eat the evidence",r:"You chew very slowly. He closes the folder.",rep:11,heat:-3,s:"Ate the evidence in front of the principal"}},{only:true});
ev('viral2',12,17,'stage',"A cereal company wants the Cake Kid for a commercial.",
 {t:"“I'm more than cake”",r:"You say no. You feel nine feet tall. {P} looks at the offer again and sits down.",joy:6,rep:4},
 {t:"Fall for money",r:"Forty takes, forty cakes. You're on a bus stop.",cash:400,rep:12,joy:-1,hp:-3,s:"Fell for a cereal commercial, forty times"},
 {hustle:{t:"Ask for a cent per box",r:"They laugh. Then they sell nine hundred thousand boxes, and stop laughing.",cash:900,iq:5,rep:9,s:"Asked for a penny per cereal box, and got it"}},{only:true});
ev('blame2',12,17,'people',"You're in real trouble this time. {F} walks into the office. “It was me,” says {F}. It wasn't.",
 {t:"Let {F} do it",r:"“Now we're even,” says {F} outside. You weren't keeping score. {F} was.",heat:-10,fr:4,s:"{F} took the blame for you, years later"},
 {t:"“No, it was me”",r:"You both insist. The principal gives up and sends you both to lunch.",heat:-4,fr:14,joy:7,rep:4,s:"Argued with {F} over who got to take the blame"},null,{only:true});
ev('told2',12,17,'people',"You need {F} to cover for you, just this once. {F} looks at you for a long moment. “Like you did for me?”",
 {t:"Apologize",r:"It's late, and you mean it. {F} thinks about it, then nods. “Okay. Go. I've got you.”",fr:16,joy:4,s:"Finally apologized to {F} about the gym"},
 {t:"“That was different”",r:"It wasn't. {F} tells the truth, exactly like you did.",fr:-10,heat:8,joy:-4,s:"{F} told on you, just like you once told on {F}"},null,{only:true});
ev('rival2',13,17,'people',"Someone's spreading a nasty rumor about you. {R} stands up in the cafeteria.",
 {t:"Brace yourself",r:"“It's not true,” says {R}, “and I've hated {N} longer than any of you.” The rumor is dead by lunch.",rep:9,riv:12,joy:6,s:"{R}, of all people, stood up for you"},
 {t:"Stand up too",r:"You're on two different tables, saying the same thing. People don't know what to do with their trays.",rep:12,riv:15,joy:7,s:"You and {R} stood up together"},null,{only:true});
ev('gig',12,17,'stage',"A wedding needs a drummer in twenty minutes. Theirs is stuck in a revolving door.",
 {t:"“I know one song”",r:"You play it eleven times, at different speeds. Nobody notices. The bride tips you.",cash:70,rep:7,joy:8,s:"Played a wedding with one song"},
 {t:"Free the drummer",r:"It takes butter. He gives you his sticks and says you're the future.",joy:7,rep:4,s:"Freed a drummer from a revolving door"},null,{only:true});
ev('boss',14,17,'shop',"Your paycheck is forty dollars short. Again. The owner says it's “a rounding thing.”",
 {t:"Let it go",r:"You need the job. You count the hours twice after that. You count everything twice.",iq:3,joy:-4},
 {t:"Bring the spreadsheet",r:"Every shift, every minute. The owner reads it, turns red and opens the register.",cash:160,iq:4,rep:5,s:"Got your stolen wages back with a spreadsheet"},
 {fuse:{t:"Say it in front of the line",r:"Eleven customers put down their croissants. You're paid in full, with interest and a croissant.",cash:200,rep:8,heat:3,s:"Got your wages back in front of eleven customers"},
  tongue:{t:"“What would your mother say?”",r:"She's standing right behind him. She owns the building. You run the register now.",cash:220,rep:7,s:"Got promoted by your boss's mother"},
  ice:{t:"Just hold out your hand",r:"You don't say a word. He counts out forty. You don't move. He counts out sixty more.",cash:100,rep:6}},{only:true});
ev('library2',14,17,'hall',"The library has named a chair after you. The plaque spells your name wrong.",
 {t:"Leave it",r:"“{NX}” becomes a local legend. You're the only one who knows.",joy:7,rep:7,s:"Has a library chair named after a misspelled version of you"},
 {t:"Fix it at night",r:"You bring your own screwdriver. The librarian holds the flashlight.",joy:8,rep:5,heat:1,s:"Has a library chair named after you, corrected by hand"},null,{only:true});

/* ---------- QUIRK CARDS: only you get these ---------- */
ev('q_liar1',5,11,'home',"Grandma knitted you a sweater. “Do you like it?”",
 {t:"“...It's itchy”",r:"She laughs so hard she drops a needle. “Finally! Nobody ever TELLS me.” The next one's perfect.",fam:9,joy:4,hp:1},
 {t:"Run out of the room",r:"You write “IT'S ITCHY” and slide it under the door. She frames it.",fam:6,joy:5},null,{q:'liar'});
ev('q_liar2',11,17,'hall',"A detective is asking the whole class who saw the break-in. He gets to you.",
 {t:"Tell him everything",r:"Everything. For two hours. Including what you had for lunch. The case is solved by dinner.",rep:12,heat:-6,joy:3,s:"Solved a robbery by being unable to shut up"},
 {t:"Cover your mouth",r:"You hum. You sweat. You point. He says you're the best witness he's ever had.",rep:8,joy:4},null,{q:'liar'});
ev('q_sleep1',5,12,'night',"You wake up at the bus stop in your pajamas, holding a ladle.",
 {t:"Take the bus home",r:"The driver doesn't ask. He's seen the ladle before.",hp:-2,rep:3,joy:4,s:"Woke up at a bus stop holding a ladle"},
 {t:"Finish whatever this was",r:"You ladle. You don't know what. It feels important. You're home by six.",joy:8,hp:-2,s:"Never found out what the ladle was for"},null,{q:'sleep'});
ev('q_sleep2',12,17,'night',"You wake up in front of a finished history essay. It's very good. You don't remember writing it.",
 {t:"Hand it in",r:"An A. {T} underlined a sentence and wrote “How did you know this?” You don't.",iq:5,rep:5,joy:3},
 {t:"Read it",r:"It ends with “Tell {P} the stove is on.” The stove IS on.",fam:12,joy:3,rep:3,s:"Sleep-wrote a warning that saved the kitchen"},null,{q:'sleep'});
ev('q_animals1',5,12,'pets',"There are eleven cats on your stoop. They've elected you.",
 {t:"Accept",r:"You give a short speech. One of them stays for good. Its name is {D}.",joy:12,set:'cat',s:"Was elected by eleven cats"},
 {t:"Go out the back",r:"There are fourteen more in the back.",joy:7,hp:-1},null,{q:'animals'});
ev('q_animals2',10,17,'street',"A police horse has stopped in the middle of the parade. It'll only follow you.",
 {t:"Lead the parade",r:"Forty thousand people. One horse. You wave like you were born for it.",rep:14,joy:11,s:"Led the city parade because a horse insisted"},
 {t:"Whisper to it",r:"It nods and goes back to work. The officer asks what you said. You say it's private.",rep:8,joy:7},null,{q:'animals'});
ev('q_loud1',5,11,'school',"You whisper {F}'s secret. The whole cafeteria heard.",
 {t:"Apologize, quietly",r:"Everybody hears that too. {F} starts laughing. So does everyone.",fr:4,joy:5,rep:2},
 {t:"Shout a bigger secret",r:"“I'M AFRAID OF THE MOON.” Nobody remembers {F}'s anymore.",fr:12,rep:5,joy:4,s:"Told the whole school you're afraid of the moon"},null,{q:'loud'});
ev('q_loud2',10,17,'sport',"The stadium's sound system is dead, and there are nine thousand people. The announcer looks at you.",
 {t:"“HELLO”",r:"No microphone needed. They ask you back for the whole season.",rep:14,cash:60,joy:9,s:"Announced a stadium game with no microphone"},
 {t:"Clear your throat",r:"That alone gets a standing ovation.",rep:9,joy:8},null,{q:'loud'});
ev('q_clumsy1',6,12,'school',"You trip over nothing and into the trophy case. It's glass. It was glass.",
 {t:"Stay down",r:"Behind the case is a wall, and in the wall there's a time capsule from 1922. You're a hero, technically.",rep:9,hp:-3,joy:5,s:"Fell through a trophy case and found a time capsule"},
 {t:"Take a bow",r:"With a silver cup on your foot. The drama teacher writes down your name.",rep:8,joy:7,hp:-3},null,{q:'clumsy'});
ev('q_clumsy2',11,17,'sport',"You're running laps. You trip, roll twice and cross the finish line first.",
 {t:"Act like you meant it",r:"By spring, four other kids run like that.",rep:10,hp:2,joy:7,s:"Won a race by falling over the line"},
 {t:"Tell the coach the truth",r:"“I know,” says the coach. “Can you do it again?” You can only ever do it.",hp:5,joy:6,rep:4},null,{q:'clumsy'});
ev('q_old1',6,12,'people',"The bridge club on the fourth floor needs a fourth player.",
 {t:"Bring your cardigan",r:"You're the youngest by sixty-eight years. You clean them out.",iq:7,cash:14,joy:7,s:"Joined a bridge club sixty-eight years too young"},
 {t:"Just for the biscuits",r:"You learn more about the city in one afternoon than in a year of school.",iq:9,joy:5},null,{q:'old'});
ev('q_old2',11,17,'school',"A classmate asks why you own a handkerchief.",
 {t:"“For emergencies”",r:"That afternoon there are four emergencies. You're ready for every one.",rep:9,joy:5},
 {t:"“Why DON'T you?”",r:"By December the whole grade has one. {P} is so proud.",rep:10,fam:3,joy:4,s:"Brought back the handkerchief"},null,{q:'old'});
ev('q_face1',5,12,'street',"A stranger hugs you. “KEVIN! Look at you!”",
 {t:"“I'm not Kevin”",r:"“Classic Kevin,” she says, and gives you twenty dollars.",cash:20,joy:5},
 {t:"Be Kevin",r:"You have lunch with Kevin's aunt. Kevin has had a very hard year. You tell her he's doing better.",joy:9,cash:20,hp:2,s:"Spent a day as somebody named Kevin"},null,{q:'face'});
ev('q_face2',12,17,'street',"There's a WANTED poster by the station. It looks quite a lot like you.",
 {t:"Grow a mustache",r:"You can't. You draw one on. Now you look exactly like him.",joy:7,heat:4,rep:2},
 {t:"Go and explain",r:"The officer holds up the poster, then you, then the poster. “Huh. Kevin's in trouble.”",heat:-5,rep:5,joy:6,s:"Was nearly arrested for being Kevin"},null,{q:'face'});
ev('q_collect1',6,12,'home',"Your bottle cap collection has taken over the closet. {P} wants the closet back.",
 {t:"Trade the caps up",r:"Caps for marbles, marbles for a watch, the watch for a bigger closet. You did it in six trades.",iq:6,cash:25,joy:6,s:"Traded bottle caps up to a watch"},
 {t:"Refuse",r:"{P}'s coats live in the hall now. The caps have a night light.",joy:7,fam:-4},null,{q:'collect'});
ev('q_collect2',11,17,'shop',"A man at the flea market goes pale when he sees your box of old keys.",
 {t:"Sell him the brass one",r:"Three hundred dollars. He runs. You'll always wonder what it opens.",cash:300,joy:4,s:"Sold a mystery key for $300"},
 {t:"Follow him",r:"It opens a door under the old theater. Inside are nine hundred hats. You take one.",joy:12,iq:4,s:"Found a secret room full of hats"},null,{q:'collect'});
ev('q_jinx1',6,12,'school',"You touch the school computer. It turns off. They all turn off. So does the clock.",
 {t:"Step away slowly",r:"Everything comes back on. {T} writes a note: “Seat {N} by the window. Far window.”",joy:5,iq:-1,rep:4},
 {t:"Touch the fire alarm",r:"No more fire drills. Ever. You're carried out on shoulders.",rep:11,joy:8,heat:4,s:"Broke the fire alarm just by touching it"},null,{q:'jinx'});
ev('q_jinx2',12,17,'street',"You lean on a traffic light. Every light in the city turns green.",
 {t:"Lean harder",r:"Eleven glorious minutes. Nobody's late for anything. There's a holiday about it now.",rep:12,joy:11,heat:5,s:"Turned every light in the city green"},
 {t:"Let go",r:"They all go purple. That isn't even a color they have.",joy:9,rep:5},null,{q:'jinx'});
ev('q_late1',6,12,'street',"You miss the school bus again. Eight blocks later, it breaks down on the bridge.",
 {t:"Stroll past and wave",r:"Forty kids, one window each. You tip your hat.",joy:9,rep:4},
 {t:"Bring them donuts",r:"You're late, but with donuts. You're never marked late again.",rep:10,cash:-6,joy:6},null,{q:'late'});
ev('q_late2',12,17,'hall',"You run into the wrong room forty minutes late. Everyone stands and claps.",
 {t:"Accept the award",r:"You don't know what it's for. Your speech is short and moving.",rep:12,joy:9,s:"Accepted an award meant for someone punctual"},
 {t:"“Wrong room, sorry”",r:"“And so MODEST,” says the host. They give you two.",rep:9,joy:8},null,{q:'late'});

/* ---------- THE SAFETY NET: when a meter runs out ---------- */
ev('sos_hp',1,17,'doc',"You wake up in a hospital bed. {P} is asleep in the chair, still wearing a coat.",
 {t:"Rest properly",r:"Two weeks of soup and cartoons. You come out taller, somehow.",hp:32,joy:3,iq:-2,s:"Spent two weeks in the hospital"},
 {t:"Learn how it all works",r:"You ask so many questions that a nurse gives you a badge. It says DOCTOR (SMALL).",hp:26,iq:6,rep:3,s:"Got a tiny doctor's badge in the hospital"},null,{only:true});
ev('sos_joy',1,17,'home',"It's been a gray kind of year. {P} notices, turns off the TV and says, “Get your shoes.”",
 {t:"Get your shoes",r:"You walk the whole river. Neither of you says much. By the last bridge, something has lifted.",joy:32,fam:8,s:"Walked the whole river with {P} when it was hard"},
 {t:"Talk first",r:"It takes a while to come out. {P} stays for all of it. Then you go and get pancakes.",joy:32,fam:10,s:"Told {P} about the gray year, over pancakes"},null,{only:true});

/* ---------- EIGHTEEN ---------- */
ev('eighteen',18,18,'home',"Eighteen candles. Everyone's in the kitchen. “Make a wish,” says {P}.",
 {t:"“One more year of this”",r:"Nobody knows what you wished for. {P} knows.",fam:10,joy:8,s:"Wished for one more year at home"},
 {t:"“{A}”",r:"You blow. They all go out at once. The whole city is right there, outside the window.",joy:6,rep:4,s:"Wished for the big one: {A}"},null,{only:true});

/* ==================================================================================
   YOUR MOVE: once a year you pick 1 of 3. h is the short hint on the card.
   ================================================================================== */
const CL_MV=[],mv=(id,a,b,at,t,h,o,x)=>CL_MV.push({id,a,b,at,t,h,...o,x:x||{}});
mv('m_read',5,9,'school',"Read everything","Smarts",{r:["You read cereal boxes, bus ads and one entire dictionary. You have opinions about the letter Q.","You read under the covers until the flashlight dies. You buy a bigger flashlight."],iq:8,joy:1});
mv('m_out',5,10,'park',"Play outside until dark","Health · Happy",{r:["Grass stains, a scraped knee, one very good stick. A perfect year.","You come home when the streetlights do. You're faster than all of them."],hp:7,joy:5});
mv('m_pal',5,12,'people',"Every day at {F}'s","Friendship",{r:["Their fridge is your fridge now. You have a chair.","You invent a language. It has nine words. Six of them mean “snack.”"],fr:12,joy:5});
mv('m_help',5,12,'home',"Help around the house","Family",{r:["You do the dishes without being asked. {P} checks you for a fever.","You fold the towels in a way that nobody has seen before. {P} keeps it."],fam:11,rep:1});
mv('m_show',5,10,'stage',"Put on a living room show","Your name",{r:["Tickets are a nickel. It sells out. The couch seats four.","You sing. You juggle one ball. There's an encore, because you announce one."],rep:6,joy:4,cash:2,k:'show'});
mv('m_save',5,10,'home',"Save every coin","Money",{r:["Under the couch alone there's six dollars.","You put your coins in a sock. The sock needs a second sock."],cash:14,iq:2});
mv('m_con',6,11,'street',"Run a very small scam","Money · Trouble",{odds:.6,by:'iq',k:'sneak',win:{r:"You sell “invisible fish.” Nobody can prove they aren't there.",cash:16,heat:6,rep:3},lose:{r:"Gary wants his money back, and he's brought his cousin. Also Gary.",heat:8,rep:-3,cash:-3}});
mv('m_study',10,17,'school',"Study like it pays","Smarts",{r:["You color-code everything. By June you dream in highlighter.","You get a system. The system is “actually do it.” It works."],iq:9,joy:-2});
mv('m_team',10,17,'sport',"Train every morning","Health",{r:["Six a.m., the river path, the same three joggers. They nod at you now.","You throw up on day one. On day two hundred, the coach asks who you are."],hp:10,rep:2,k:'body'});
mv('m_sleep',10,17,'home',"Sleep. Just sleep.","Health · Happy",{r:["You sleep like it's a sport. You're very good at it.","You miss a few things. You don't miss them."],hp:6,joy:7,iq:-1});
mv('m_biz',10,14,'street',"Walk dogs for money","Money",{r:["Nine dogs, two hands. You see things from ground level for a while.","The dogs respect you. The owners tip you. A poodle named Frank runs payroll."],cash:75,hp:3});
mv('m_volun',10,17,'people',"Help out at the shelter","Your name · Happy",{r:["You serve soup on Sundays. People start saving you a seat.","You learn forty names. Forty people learn yours."],rep:7,joy:4});
mv('m_truce',9,17,'people',"Make peace with {R}","Rival",{odds:.55,by:'rep',win:{r:"You bring two sodas. {R} takes one. Nobody says the word “sorry,” but it's there.",riv:22,joy:4,s:"Made peace with {R}"},lose:{r:"You bring two sodas. {R} takes both.",riv:3,joy:-3}},{riv:-1});
mv('m_movie',11,16,'night',"Sneak into the movies","Happy · Trouble",{odds:.65,by:'iq',k:'sneak',win:{r:"You see four in one day and live on popcorn from other people's buckets.",joy:11,heat:5},lose:{r:"The usher's flashlight finds you in the front row. You're both embarrassed. You more.",heat:8,joy:-2}});
mv('m_film',12,17,'stage',"Post a video every day","Your name",{r:["Day 3: four views. Day 300: someone on the bus says, “Hey, it's you.”","You review benches. People care about the benches. You were right about the benches."],rep:9,joy:2,iq:-1,k:'show'});
mv('m_work',14,17,'shop',"Work weekends","Money",{r:["You learn how to say “I'll check in the back.” There is no back.","You get a name tag. It says “TRAINEE” until August. You earn that name tag."],cash:260,joy:-3,hp:-2});
mv('m_flip',12,17,'shop',"Buy low, sell high","Money",{odds:.55,by:'iq',win:{r:"You buy nine broken lamps and sell nine “lamp projects.”",cash:190,iq:3},lose:{r:"You own forty left shoes. Only left.",cash:-45,iq:3}},{cash:45});
mv('m_sunday',11,17,'home',"Sunday dinners at home","Family",{r:["Phones in a bowl. It's awkward for a month, and then it's the best part of the week.","You learn to cook one thing. You cook it every Sunday. Nobody complains out loud."],fam:12,joy:4});
mv('m_club',11,17,'school',"Start a club","Your name · Smarts",{r:["The Bridge Appreciation Society has four members and one bridge.","Debate club. The motion is “This house has snacks.” It does. Forty people join."],rep:7,iq:3,joy:2});
mv('m_crowd',13,17,'night',"Run with the wrong crowd","Money · Trouble",{odds:.6,by:'rep',k:'sneak',win:{r:"You're the lookout, mostly. You look out. It turns out you're good at it.",cash:150,heat:14,rep:5,s:"Started running with the wrong crowd"},lose:{r:"Everybody runs. You run last. You spend a night explaining yourself to {P}.",heat:20,fam:-10,joy:-4,s:"Was the slowest one running"}});
mv('m_low',8,17,'home',"Lay low and clean up","Less trouble",{r:["You carry groceries for the whole building. People start using your first name again.","You're boring for a full year. It's harder than it looks."],heat:-18,joy:-1,fam:3},{heat:14});

/* ==================================================================================
   THE OPENING DEAL
   ================================================================================== */
const CL_TR={
 tongue:["Silver Tongue","Talk your way into things, and out of them."],
 fuse:["Short Fuse","You win every shouting match, including the wrong ones."],
 photo:["Photographic Memory","If you've seen the page, you still have the page."],
 clown:["Class Clown","Make them laugh and they'll forgive nearly anything."],
 brave:["No Fear","The part of your brain that says “don't” is on a break."],
 hands:["Fast Hands","Catch it, fix it, braid it, grab it."],
 heart:["Big Heart","You can tell what people need before they can."],
 ice:["Ice Water","Your pulse doesn't change. Ever. It worries doctors."],
 tinker:["Tinkerer","You take things apart, and they come back better."],
 eyes:["Sharp Eyes","You see what everybody else walks past."],
 hustle:["Born Hustler","Everything has a price, and you know what it is."],
 lucky:["Lucky Penny","Play it on a gamble and you can't lose."]};
/* yr: what the quirk does every year. The rules for bending cards are in r_city.js */
const CL_QK={
 liar:["Can't Lie","Every lie you try turns into the truth. Your family trusts you completely.",{fam:2}],
 sleep:["Sleepwalker","You go places at night. It's hard on your health, and wonderful for your stories.",{hp:-1}],
 animals:["Animals Follow You","Cats, dogs, horses, one goose. You're never lonely.",{joy:2}],
 loud:["No Indoor Voice","People always hear you. Sneaking around is much harder.",{rep:1}],
 clumsy:["Two Left Feet","You fall over a lot. Sports are harder, but people love you for it.",{joy:1,rep:1}],
 old:["Old Soul","Grown-ups adore you. Other kids aren't always sure.",{iq:2,joy:-1}],
 face:["One of Those Faces","Strangers think you're Kevin. It's hard to get famous, or caught."],
 collect:["Collects Everything","It's not junk. Every birthday you sell a little of it.",{cash:6}],
 jinx:["Electronics Hate You","Screens go dark when you walk in. You read a lot instead.",{iq:1}],
 late:["Always Late","You miss the bus, and also the disaster.",{joy:1}]};
/* steps: [age it opens, stat that helps, name, hint, if it works, if it doesn't, the line for your story] */
const CL_AS={
 mayor:["Run This City","Win votes. Change rules. Get a statue.",'rep',[
  [8,'rep',"Run for class president","“More recess” is a real platform. You win by nine votes and one bribe of raisins.","You lose to Gary. GARY.","Won class president"],
  [12,'rep',"Get a crosswalk built","Four hundred signatures. The paint's still wet when you walk across it first.","City Hall says your form is the wrong size. You'll be back.","Got the city to build a crosswalk"],
  [15,'iq',"Speak at City Hall","Three minutes. By the end, the mayor is taking notes on YOU.","Your voice cracks on the word “citizens.” You sit down and rewrite it.","Gave a speech at City Hall"]]],
 star:["Household Name","You want strangers to know your name, and your sandwich order.",'rep',[
  [8,'joy',"Win the talent show","You do the thing with the hoops. The gym stands up.","A second-grader with a ferret beats you. It was a very good ferret.","Won the talent show"],
  [12,'rep',"Get on local TV","Ninety seconds on the morning show. The host asks YOU for a photo.","You're bumped for a very large pumpkin.","Was on the morning news"],
  [15,'rep',"Play the block party","Six hundred people. They sing it back to you, and you've never been so awake.","The speakers die in the first song. You'll get another night.","Headlined the block party"]]],
 ghost:["Untouchable","Get away with everything. Leave no fingerprints.",'iq',[
  [8,'iq',"Run the snack market","You control the pudding. Who controls the pudding controls the cafeteria.","Someone talks. It's always the raisins kid.","Controlled the pudding"],
  [12,'iq',"Get the master key","You don't use it. You just want them to wonder.","The janitor has six keys and the hearing of an owl.","Got the school's master key"],
  [15,'iq',"The prank nobody can prove","The fountain runs pink for a week. You had an alibi, a receipt and a tan.","You leave one footprint. You buy new shoes and start over.","Turned the city fountain pink, allegedly"]]],
 boss:["Top of the Ladder","Corner office. Big window. A chair that spins.",'iq',[
  [8,'iq',"Get straight A's","{T} has to look up what comes after “excellent.”","One B. In art. ART.","Got straight A's"],
  [12,'rep',"Shadow a big shot","You follow an architect around for a day and find a mistake in the blueprint.","You shadow the wrong person. He's a mime. It's a long day.","Found a mistake in a real blueprint"],
  [15,'iq',"Land the internship","Four hundred applied. They take one, and give you a badge that opens doors.","“Strong candidate,” they say. You put it on the mirror and apply again.","Landed the summer internship"]]],
 money:["Self-Made","Start with nothing. End with a building.",'iq',[
  [8,'iq',"Earn your first fifty","Shoveling, selling, singing. The last dollar is a wet one. You frame it.","You make forty-six dollars and buy a skateboard. Start again.","Earned your first fifty dollars"],
  [12,'rep',"Hire {F}","You make business cards. {F}'s say “Vice President of Carrying.”","{F} wants dental. Talks break down.","Hired {F} as Vice President of Carrying"],
  [15,'iq',"Open a stand on Market Street","A folding table, a real permit, and a line around the corner by noon.","The permit office closes at 4:55. You get there at 4:56.","Opened a stand on Market Street"]]],
 table:["Never Eat Alone","Fame fades. A full table doesn't.",'joy',[
  [8,'joy',"Throw a party where everyone comes","Even the kid who never goes to things. Especially that kid.","You write the wrong date on all thirty invitations. {F} comes. It's lovely.","Threw a party where everyone came"],
  [12,'rep',"End the feud on your street","Two families, eleven years, one stolen ladder. You find the ladder.","They agree on one thing: you should mind your own business.","Ended an eleven-year feud by finding a ladder"],
  [15,'joy',"Get the whole building to dinner","Sixty people, one long table made of doors. Nobody wants to go home.","It rains on the roof and the pasta floats. Next year, umbrellas.","Got sixty neighbors around one table"]]],
 record:["World Record Holder","Any record. You're not picky.",'hp',[
  [8,'hp',"Stand on one foot for three hours","Three hours and one minute. The minute was for {R}.","Two hours fifty-eight. A bee had other plans.","Stood on one foot for three hours"],
  [12,'iq',"The longest paper clip chain","It goes out the door, down the stairs and into history.","At four blocks long, a bus drives through it.","Made a paper clip chain six blocks long"],
  [15,'rep',"The largest human pigeon","Eleven hundred people in gray. From the air, it's magnificent. From the ground, it's chaos.","Only nine people show up. It's a small pigeon.","Organized the largest human pigeon ever"]]],
 hero:["Save Somebody","When it goes wrong, you want to be the one who's there.",'hp',[
  [8,'iq',"Learn first aid","You bandage everybody in the house. Nobody was hurt. Nobody can move.","You practice on Uncle Ray. He's fine. He's mostly fine.","Learned first aid on the whole family"],
  [12,'hp',"Saturdays at the firehouse","They let you ride along. They let you use the horn.","You're too short for the ladder. They mark the wall and tell you to come back.","Spent Saturdays at the firehouse"],
  [15,'hp',"Be there when it counts","A man goes down on the platform. Everyone freezes. You don't. He sends you a card every year.","It's a false alarm. The man's napping. You sit with him anyway.","Saved a man's life on a subway platform"]]]};
const CL_NAMES={you:"Alex Sam Jordan Riley Max Charlie Remy Quinn Frankie Jules Rowan Micah Toni Robin Kai Ellis Marlo Nico Bea Otis Ruby Theo Iris Leo Nina Omar Zadie Felix".split(' '),
 kid:"Benny Priya Marcus Lena Desmond Yuki Tomas Aisha Gus Marisol Hank Noor Dex Paloma Winston Greta Mateo Ingrid Cyrus Odette Darnell Sofia".split(' '),
 riv:"Preston Victoria Chad Beatrix Sterling Cordelia Blaine Portia Maxwell Regina Thaddeus Blair".split(' '),
 teach:"Mr. Pruitt|Ms. Delgado|Mr. Achebe|Mrs. Lindqvist|Mr. Tanaka|Ms. Fontaine|Mr. Boyle|Mrs. Haddad".split('|'),
 pet:"Waffles Sergeant Meatball Duchess Pickle Taxi Biscotti Moose Pretzel Hubert".split(' ')};
const CL_GRADE=["Just born","One whole year","The terrible one","Preschool","Preschool, again","Kindergarten","First grade","Second grade","Third grade","Fourth grade","Fifth grade","Sixth grade","Seventh grade","Eighth grade","Ninth grade","Sophomore year","Junior year","Senior year","Eighteen"];
