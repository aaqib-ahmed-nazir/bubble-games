// Brainy Whiskers. Trivia, then something to watch, then trivia again.
Party.add("quiz", (G) => {
  // question, right answer, three wrong ones
  const facts = [
    ["What is a group of kittens called?", "A litter", "A pack", "A flock", "A school"],
    ["How many lives do people say a cat has in Britain?", "Nine", "Three", "Five", "Twelve"],
    ["What do cats use their whiskers for?", "Feeling their way", "Hearing", "Tasting food", "Keeping warm"],
    ["What is a male cat called?", "A tom", "A buck", "A ram", "A drake"],
    ["What sound does a happy cat usually make?", "A purr", "A bark", "A moo", "A quack"],
    ["Which big cat has a mane?", "Lion", "Tiger", "Leopard", "Cheetah"],
    ["Which is the fastest land animal?", "Cheetah", "Horse", "Greyhound", "Ostrich"],
    ["Which cat is famous for loving lasagne?", "Garfield", "Tom", "Felix", "Sylvester"],
    ["What is catnip?", "A plant", "A fish", "A toy mouse", "A blanket"],
    ["About how much of the day do cats sleep?", "More than half", "One hour", "Two hours", "None of it"],
    ["What do you call a baby kangaroo?", "A joey", "A cub", "A calf", "A pup"],
    ["How many legs does a spider have?", "Eight", "Six", "Ten", "Four"],
    ["How many hearts does an octopus have?", "Three", "One", "Two", "Eight"],
    ["Which bird cannot fly?", "Penguin", "Swan", "Robin", "Owl"],
    ["What do pandas mostly eat?", "Bamboo", "Fish", "Honey", "Grass"],
    ["Which animal is the tallest?", "Giraffe", "Elephant", "Camel", "Moose"],
    ["What is the largest animal ever known?", "Blue whale", "Elephant", "T. rex", "Giant squid"],
    ["What do caterpillars turn into?", "Butterflies or moths", "Beetles", "Worms", "Spiders"],
    ["What do bees make?", "Honey", "Milk", "Silk", "Jam"],
    ["Where does a koala come from?", "Australia", "China", "Brazil", "Canada"],
    ["What is a baby frog called?", "Tadpole", "Gosling", "Foal", "Kid"],
    ["Which animal has black and white stripes?", "Zebra", "Lion", "Hippo", "Otter"],
    ["What colour is a flamingo?", "Pink", "Blue", "Green", "Grey"],
    ["What are baby goats called?", "Kids", "Calves", "Lambs", "Pups"],
    ["Which planet is known as the Red Planet?", "Mars", "Venus", "Saturn", "Neptune"],
    ["Which is the biggest planet in our solar system?", "Jupiter", "Earth", "Mars", "Uranus"],
    ["How many planets go round our Sun?", "Eight", "Seven", "Nine", "Ten"],
    ["What is the Sun?", "A star", "A planet", "A moon", "A comet"],
    ["Who was the first person to walk on the Moon?", "Neil Armstrong", "Buzz Aldrin", "Yuri Gagarin", "Tim Peake"],
    ["What pulls things down to the ground?", "Gravity", "Magnets", "Wind", "Friction"],
    ["What is frozen water called?", "Ice", "Steam", "Fog", "Salt"],
    ["At what temperature does water boil at sea level?", "100°C", "50°C", "75°C", "200°C"],
    ["Which gas do we need to breathe in to live?", "Oxygen", "Helium", "Neon", "Hydrogen"],
    ["How many bones does an adult human have?", "206", "52", "106", "512"],
    ["Which part of the body pumps blood?", "The heart", "The lungs", "The brain", "The liver"],
    ["What do plants need from the Sun?", "Light", "Sand", "Sound", "Salt"],
    ["What is the hardest natural material?", "Diamond", "Gold", "Iron", "Granite"],
    ["How many colours are usually named in a rainbow?", "Seven", "Five", "Six", "Ten"],
    ["What do you get if you mix blue and yellow?", "Green", "Purple", "Orange", "Brown"],
    ["What do you get if you mix red and white?", "Pink", "Orange", "Grey", "Purple"],
    ["How many sides does a hexagon have?", "Six", "Five", "Seven", "Eight"],
    ["How many minutes are in two hours?", "120", "100", "90", "200"],
    ["How many days are in a leap year?", "366", "365", "364", "360"],
    ["What is half of 50?", "25", "20", "15", "30"],
    ["What is 9 times 7?", "63", "56", "72", "61"],
    ["How many seconds are in a minute?", "60", "30", "100", "24"],
    ["Which month has the fewest days?", "February", "April", "June", "November"],
    ["What shape has three sides?", "Triangle", "Square", "Circle", "Pentagon"],
    ["What is the capital of France?", "Paris", "Lyon", "Rome", "Madrid"],
    ["What is the capital of Japan?", "Tokyo", "Kyoto", "Seoul", "Beijing"],
    ["What is the capital of Australia?", "Canberra", "Sydney", "Melbourne", "Perth"],
    ["What is the capital of Scotland?", "Edinburgh", "Glasgow", "Aberdeen", "Dundee"],
    ["Which country is shaped like a boot?", "Italy", "Spain", "Greece", "Norway"],
    ["Which is the largest ocean?", "Pacific", "Atlantic", "Indian", "Arctic"],
    ["Which is the tallest mountain above sea level?", "Everest", "K2", "Ben Nevis", "Mont Blanc"],
    ["Which desert covers much of North Africa?", "Sahara", "Gobi", "Mojave", "Atacama"],
    ["In which country are the pyramids of Giza?", "Egypt", "Mexico", "Peru", "India"],
    ["Which city has the Eiffel Tower?", "Paris", "London", "Berlin", "Vienna"],
    ["Which country gave New York the Statue of Liberty?", "France", "Italy", "Spain", "Britain"],
    ["On which continent is Brazil?", "South America", "Africa", "Asia", "Europe"],
    ["Which language has the most native speakers?", "Mandarin Chinese", "English", "French", "German"],
    ["What is sushi usually wrapped in?", "Seaweed", "Lettuce", "Paper", "Pastry"],
    ["What is the main ingredient of guacamole?", "Avocado", "Peas", "Cucumber", "Lime"],
    ["Which fruit has its seeds on the outside?", "Strawberry", "Apple", "Grape", "Melon"],
    ["What is chocolate made from?", "Cocoa beans", "Coffee beans", "Dates", "Hazelnuts"],
    ["What is dried to make a raisin?", "A grape", "A plum", "A cherry", "A fig"],
    ["Which country does pizza come from?", "Italy", "France", "Mexico", "Turkey"],
    ["What is hummus mostly made from?", "Chickpeas", "Lentils", "Potatoes", "Rice"],
    ["Which vegetable makes many people cry?", "Onion", "Carrot", "Potato", "Pea"],
    ["What do you call a pancake cooked in a square grid iron?", "A waffle", "A crumpet", "A scone", "A bagel"],
    ["What colour are most emeralds?", "Green", "Red", "Blue", "Yellow"],
    ["How many strings does a violin have?", "Four", "Six", "Five", "Eight"],
    ["How many keys are on a full-size piano?", "88", "66", "72", "100"],
    ["Which instrument do you hit with sticks?", "Drums", "Flute", "Harp", "Violin"],
    ["Who painted the Mona Lisa?", "Leonardo da Vinci", "Van Gogh", "Picasso", "Monet"],
    ["Who wrote Romeo and Juliet?", "Shakespeare", "Dickens", "Roald Dahl", "Jane Austen"],
    ["Who wrote Matilda?", "Roald Dahl", "J. K. Rowling", "Enid Blyton", "A. A. Milne"],
    ["What does Paddington Bear love to eat?", "Marmalade", "Honey", "Jam", "Peanut butter"],
    ["What does Winnie-the-Pooh love to eat?", "Honey", "Fish", "Marmalade", "Cheese"],
    ["What is the name of the snowman in Frozen?", "Olaf", "Sven", "Kristoff", "Hans"],
    ["What kind of fish is Nemo?", "Clownfish", "Goldfish", "Tuna", "Pufferfish"],
    ["What is Harry Potter's owl called?", "Hedwig", "Errol", "Hermes", "Pigwidgeon"],
    ["In Toy Story, what kind of toy is Woody?", "A cowboy", "An astronaut", "A dinosaur", "A robot"],
    ["How many players from one team are on a football pitch?", "Eleven", "Nine", "Ten", "Twelve"],
    ["How many points is a try worth in rugby union?", "Five", "Three", "Four", "Seven"],
    ["In which sport do you use a shuttlecock?", "Badminton", "Tennis", "Cricket", "Golf"],
    ["How often are the Summer Olympics usually held?", "Every four years", "Every year", "Every two years", "Every ten years"],
    ["How many rings are in the Olympic symbol?", "Five", "Four", "Six", "Seven"],
    ["How many squares are on a chessboard?", "64", "32", "81", "100"],
    ["What do you roll to move in most board games?", "Dice", "Marbles", "Coins", "Yarn"],
    ["What was used before zips to close clothes?", "Buttons", "Magnets", "Velcro", "Tape"],
    ["Which came first?", "The wheel", "The bicycle", "The car", "The train"],
    ["What do you call a scientist who studies fossils?", "Palaeontologist", "Astronomer", "Chemist", "Botanist"],
    ["Which dinosaur had three horns?", "Triceratops", "Stegosaurus", "Diplodocus", "Velociraptor"],
    ["What has keys but cannot open locks?", "A piano", "A door", "A safe", "A car"],
    ["What gets wetter the more it dries?", "A towel", "A sponge cake", "The Sun", "A hairdryer"],
    ["What has hands but cannot clap?", "A clock", "A glove shop", "A cat", "A chair"],
    ["What has to be broken before you can use it?", "An egg", "A cup", "A pencil", "A phone"],
    ["Which word is spelled wrong?", "Freind", "Because", "Believe", "Receive"],
    ["Which is the longest river in Britain?", "Severn", "Thames", "Trent", "Tay"],
  ];
  // Slang from both ends of the sofa, so Gran and the kids each get their turn.
  const slang = [
    ["Translate for Gran: \"no cap\"", "No lie", "No hat", "No phone", "No thanks"],
    ["Translate for Gran: \"lock in\"", "Concentrate", "Lose your keys", "Stay at home", "Shut the door"],
    ["Translate for Gran: \"let them cook\"", "Let them get on with it", "Order a pizza", "Stay out of the sun", "Make some toast"],
    ["Translate for Gran: \"we're cooked\"", "We're in trouble", "Dinner is ready", "We're too warm", "We're full up"],
    ["Translate for Gran: \"touch grass\"", "Go outside", "Mow the lawn", "Buy a plant", "Play football"],
    ["Translate for Gran: \"minus 1000 aura\"", "That was not cool", "It is freezing", "You owe me money", "The battery is flat"],
    ["Translate for Gran: \"brainrot\"", "Silly videos you can't stop", "Old fruit", "A headache", "Homework"],
    ["Translate for Gran: \"bet\"", "Okay, deal", "I need a coin", "A racehorse", "Goodnight"],
    ["Translate for Gran: \"a side quest\"", "A random little adventure", "A side salad", "A quiz question", "A wrong turn"],
    ["Translate for Gran: \"absolute cinema\"", "That was brilliant", "Pass the popcorn", "Be quiet", "Turn the lights off"],
    ["Translate for Gran: \"such an NPC\"", "Someone on autopilot", "A police officer", "A new neighbour", "A kind of phone"],
    ["Translate for Gran: \"a glow up\"", "A big improvement", "A new lamp", "A sunburn", "A Christmas tree"],
    ["What does \"six seven\" mean?", "Nobody really knows", "Thirteen", "Half past six", "A bus"],
    ["Translate for the kids: \"the cat's pyjamas\"", "Something excellent", "A dressing gown", "Cat hair", "A lie-in"],
    ["Translate for the kids: \"codswallop\"", "Nonsense", "Fish and chips", "A big splash", "A sore throat"],
    ["Translate for the kids: \"spend a penny\"", "Go to the toilet", "Buy a sweet", "Make a wish", "Play a game"],
    ["Translate for the kids: \"gobsmacked\"", "Very surprised", "Very full", "Slightly hurt", "Chewing gum"],
    ["Translate for the kids: \"it's brass monkeys\"", "It's very cold", "It's very loud", "It's a zoo", "It's shiny"],
  ];
  const winter = [
    ["Which of Santa's reindeer has a red nose?", "Rudolph", "Dasher", "Comet", "Blitzen"],
    ["What do people often leave out for Santa in Britain?", "A mince pie", "A sandwich", "An apple pie", "Crisps"],
    ["What do you leave out for the reindeer?", "A carrot", "A biscuit", "A fish", "Cheese"],
    ["What is Frosty the Snowman's nose made of?", "A button", "A carrot", "A cherry", "Coal"],
    ["Which country sends London a Christmas tree each year?", "Norway", "Germany", "Canada", "Finland"],
    ["What do you pull at a British Christmas dinner?", "A cracker", "A cookie", "A curtain", "A candle"],
    ["What was given on the fifth day of Christmas?", "Five gold rings", "Six geese", "Twelve drummers", "Eight maids"],
    ["What was given on the first day of Christmas?", "A partridge in a pear tree", "Two turtle doves", "Three French hens", "Four calling birds"],
    ["What do you traditionally kiss under?", "Mistletoe", "Holly", "Ivy", "Tinsel"],
    ["What does the Grinch steal?", "Christmas", "Easter", "The Moon", "Halloween"],
    ["How many points does a snowflake usually have?", "Six", "Five", "Eight", "Four"],
    ["What is the day after Christmas called in Britain?", "Boxing Day", "Bank Day", "Pancake Day", "New Year's Eve"],
    ["In Home Alone, what is the boy called?", "Kevin", "Buzz", "Harry", "Marv"],
    ["What sits on top of many Christmas trees?", "A star or an angel", "A sock", "A pudding", "A sledge"],
    ["In the song, what does Santa check twice?", "His list", "His sleigh", "The weather", "His beard"],
    ["What is Scrooge's first name?", "Ebenezer", "Jacob", "Bob", "Tim"],
    ["Which animal pulls Santa's sleigh?", "Reindeer", "Huskies", "Horses", "Penguins"],
    ["What colour are mistletoe berries?", "White", "Red", "Blue", "Black"],
  ];
  const kinds = ["cat", "duck", "tiger", "panda", "frog", "bunny", "koala", "monkey"];
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const any = (n) => Math.floor(Math.random() * n);
  const mix = (list) => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = any(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  // ---- set ---------------------------------------------------------------
  const S = Stage.open({ sky: "#2a1766", fov: 28, reach: 15, sunAt: [-7, 15, 13], sun: 2, fill: 1.7, top: "#fff1ff", ground: "#8d6bff" });
  S.sky("#1c0f52", "#8a45d6", { stars: 90 });
  S.cam(0, 5.2, 24, 0, 4.9, 0);
  const n = G.cast.length,
    gap = Math.min(3.1, 21 / n),
    set = S.group(S.scene);
  S.shape(set, "disc", "#5b34b8", 0, -0.55, -1, 36, 1, 22);
  S.shape(set, "disc", "#7d4fe0", 0, -0.1, 0, 28, 0.2, 13);
  for (let i = 0; i < 15; i++) S.shape(set, "tube", i % 2 ? "#c22b57" : "#e8446c", -14 + i * 2, 7, -7, 2.1, 15, 1.2);
  S.fuse(set, true);
  Props.lights(S, S.scene, [-12, 11.4, -5], [0, 11.4, -5], 18, 0.8);
  Props.lights(S, S.scene, [0, 11.4, -5], [12, 11.4, -5], 18, 0.8);
  for (const [i, p] of G.cast.entries()) {
    p.at = (i - (n - 1) / 2) * gap;
    p.rig = S.critter(p, 0.86);
    p.rig.root.position.set(p.at, 0.05, 2.6);
    p.rig.root.rotation.y = Math.PI - p.at * 0.03;
    p.streak = 0;
    const desk = S.group(S.scene, p.at, 0, 4.1);
    S.slab(desk, p.color, 0, 0.45, 0, Math.min(2.2, gap * 0.86), 0.95, 0.9, 0.16);
    S.slab(desk, "#ffffff", 0, 0.98, 0, Math.min(2.4, gap * 0.94), 0.16, 1.1, 0.07);
    S.fuse(desk);
    p.lamp = S.shape(S.scene, "ball", S.mat("#8fecc6", { glow: 0.7 }), p.at, 1.24, 4.1, 0.38);
    p.lamp.visible = false;
  }
  // ---- things to watch ---------------------------------------------------
  const photo = (s, yaw = 0.35, body = false, look = [0, 0, 0, 0]) => Critter.photo(s, look, { size: 200, body, yaw });
  function ghost(s) {
    const c = document.createElement("canvas");
    c.width = c.height = 200;
    const g = c.getContext("2d");
    g.drawImage(photo(s, 0.5, true), 0, 0);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = "#1a1145";
    g.fillRect(0, 0, 200, 200);
    return c;
  }
  const options = (right, wrong) => {
    const o = mix([right, ...wrong.slice(0, 3)]);
    return { o, a: o.indexOf(right) };
  };
  const numbers = (right) => {
    const set = new Set([right]);
    while (set.size < 4) set.add(Math.max(0, right + any(7) - 3));
    const o = [...set].sort((a, b) => a - b).map(String);
    return { o, a: o.indexOf(String(right)) };
  };
  const hard = G.level;
  const shows = {
    count() {
      const star = any(8),
        total = 3 + hard + any(4),
        list = [];
      for (let i = 0; i < total; i++) list.push(star);
      for (let i = 0; i < 5 + hard * 2; i++) list.push((star + 1 + any(7)) % 8);
      const run = mix(list).map((s, i) => ({ s, t: i * 0.42 + Math.random() * 0.2, dir: Math.random() < 0.5 ? 1 : -1, y: any(3), v: 0.85 + Math.random() * 0.35 }));
      const last = run.length * 0.42 + 2.4;
      return {
        q: `Count the ${kinds[star]}s!`,
        then: `How many ${kinds[star]}s ran past?`,
        ...numbers(total),
        watch: last,
        draw(pen, b, t, done, asking) {
          if (asking) return Stage.text("?", b.x + b.w / 2, b.y + b.h / 2, 170, "#ffd92e");
          if (done) {
            for (let i = 0; i < total; i++) pen.drawImage(photo(star, 0.4, true), b.x + b.w / 2 + (i - total / 2) * 105, b.y + b.h / 2 - 75, 150, 150);
            return;
          }
          for (const r of run) {
            const f = (t - r.t) * 0.5 * r.v;
            if (f < -0.1 || f > 1.1) continue;
            const x = b.x + (r.dir > 0 ? f : 1 - f) * b.w;
            const s = 150;
            pen.drawImage(photo(r.s, r.dir > 0 ? 1.15 : -1.15, true), x - s / 2, b.y + 18 + r.y * (b.h - s - 30) * 0.5 - Math.abs(Math.sin(t * 11 + r.t * 9)) * 14, s, s);
          }
        },
      };
    },
    cups() {
      let at = [0, 1, 2];
      const star = any(3),
        swaps = [],
        many = 5 + hard * 2,
        pace = [0.55, 0.42, 0.31][hard];
      let last = "";
      while (swaps.length < many) {
        const [a, b] = mix([0, 1, 2]);
        const id = [a, b].sort().join();
        if (id === last) continue;
        last = id;
        swaps.push([a, b, [...at]]);
        [at[a], at[b]] = [at[b], at[a]];
      }
      const end = [...at];
      const o = ["Left", "Middle", "Right"];
      return {
        q: "Bubble is hiding. Keep your eyes on the present!",
        then: "Which present is Bubble in?",
        o,
        a: end[star],
        watch: 1.7 + many * pace + 0.3,
        draw(pen, b, t, done) {
          const k = Math.floor((t - 1.7) / pace),
            f = clamp((t - 1.7) / pace - k, 0, 1),
            e = f * f * (3 - 2 * f);
          for (let i = 0; i < 3; i++) {
            let x = end[i],
              y = 0;
            if (t < 1.7) x = swaps[0][2][i];
            else if (k < swaps.length) {
              const [a, c, was] = swaps[k];
              x = was[i];
              if (i === a) x += (was[c] - was[a]) * e;
              if (i === c) x += (was[a] - was[c]) * e;
              if (i === a) y = -Math.sin(e * Math.PI) * 46;
              if (i === c) y = Math.sin(e * Math.PI) * 46;
            }
            const cx = b.x + b.w * (0.2 + x * 0.3),
              cy = b.y + b.h * 0.6 + y;
            const lift = i === star ? (done ? 120 : Math.max(0, Math.min(1, 1.5 - t)) * 130) : 0;
            if (i === star && lift > 4) pen.drawImage(photo(0), cx - 75, cy - 92, 150, 150);
            Stage.panel(cx - 88, cy - 70 - lift, 176, 140, ["#e8354a", "#e8354a", "#e8354a"][i], 14, "#14204a");
            pen.fillStyle = "#ffe9a8";
            pen.fillRect(cx - 15, cy - 68 - lift, 30, 136);
            Stage.panel(cx - 98, cy - 92 - lift, 196, 42, "#ff5f6f", 12, "#14204a");
            pen.fillStyle = "#ffe9a8";
            pen.fillRect(cx - 15, cy - 90 - lift, 30, 38);
          }
        },
      };
    },
    shadow() {
      const star = any(8),
        g = ghost(star);
      return {
        q: "Whose shadow is this?",
        ...options(cap(kinds[star]), mix(kinds.filter((_, i) => i !== star)).map(cap)),
        watch: 0,
        draw(pen, b, t, done) {
          const s = b.h * 1.02,
            x = b.x + b.w / 2 - s / 2;
          pen.fillStyle = "#ffe08a";
          pen.beginPath();
          pen.arc(b.x + b.w / 2, b.y + b.h / 2, b.h * 0.47, 0, 7);
          pen.fill();
          pen.save();
          pen.translate(x + s / 2, b.y + b.h / 2);
          pen.rotate(done ? 0 : Math.sin(t * 1.2) * 0.35 + Math.PI * (hard === 2 ? 1 : 0));
          pen.drawImage(done ? photo(star, 0.5, true) : g, -s / 2, -s / 2, s, s);
          pen.restore();
        },
      };
    },
    missing() {
      const things = mix([["🎁", "Present"], ["🧦", "Sock"], ["🔔", "Bell"], ["🍪", "Cookie"], ["🐟", "Fish"], ["🧶", "Yarn"], ["🎈", "Balloon"], ["🍓", "Strawberry"], ["🚗", "Car"], ["⭐", "Star"], ["🎩", "Hat"], ["🥕", "Carrot"], ["🔑", "Key"], ["⚽", "Football"]]);
      const many = 5 + hard,
        list = things.slice(0, many),
        gone = list[any(many)],
        rest = mix(list.filter((x) => x !== gone));
      return {
        q: "Remember these!",
        then: "What's missing?",
        ...options(gone[1], mix(list.filter((x) => x !== gone)).slice(0, 1).map((x) => x[1]).concat(things.slice(many, many + 2).map((x) => x[1]))),
        watch: 4.6,
        draw(pen, b, t, done, asking) {
          const show = done || !asking ? list : rest;
          const hide = !asking && t > 4;
          show.forEach((it, i) => {
            const x = b.x + (b.w * (i + 0.5)) / show.length,
              y = b.y + b.h * 0.5 + Math.sin(t * 2 + i) * 8;
            Stage.panel(x - 64, y - 74, 128, 148, done && it === gone ? "#8fecc6" : "#ffffff", 24, "#14204a");
            pen.font = "80px sans-serif";
            pen.textAlign = "center";
            pen.textBaseline = "middle";
            pen.fillStyle = "#14204a";
            pen.fillText(hide ? "🐾" : it[0], x, y + 4);
          });
        },
      };
    },
    ink() {
      const tones = [["Red", "#ff3f57"], ["Blue", "#3a94ff"], ["Green", "#26c46b"], ["Yellow", "#ffd92e"], ["Purple", "#b277ff"], ["Orange", "#ff9330"]];
      const [word, paint, ...rest] = mix(tones);
      const byInk = Math.random() < 0.7;
      const right = byInk ? paint : word,
        trap = byInk ? word : paint;
      return {
        q: byInk ? "What colour is the PAINT?" : "What does the word SAY?",
        ...options(right[0], [trap[0], rest[0][0], rest[1][0]]),
        watch: 0,
        draw(pen, b, t) {
          Stage.text(word[0].toUpperCase(), b.x + b.w / 2, b.y + b.h / 2, 190 + Math.sin(t * 3) * 10, paint[1]);
        },
      };
    },
    race() {
      const who = mix([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 4),
        rank = any(3) + 1;
      // Everyone changes pace, so the leader at halfway rarely wins.
      const cats = who.map((s) => ({ s, end: 0, a: Math.random() * 0.5 + 0.25 }));
      mix(cats).forEach((c, i) => (c.end = 3.5 + i * [0.62, 0.42, 0.3][hard]));
      const order = [...cats].sort((a, b) => a.end - b.end);
      const place = (c, t) => {
        const f = clamp(t / c.end, 0, 1.12);
        return f + Math.sin(f * Math.PI) * (c.a - 0.5) * 0.55;
      };
      return {
        q: "Watch the finish line!",
        then: `Who finished ${["", "first", "second", "third"][rank]}?`,
        ...options(cap(kinds[order[rank - 1].s]), order.filter((_, i) => i !== rank - 1).map((c) => cap(kinds[c.s]))),
        watch: 5.9,
        draw(pen, b, t, done, asking) {
          const h = b.h / 4;
          for (let i = 0; i < 4; i++) {
            pen.fillStyle = i % 2 ? "#ffffff22" : "#ffffff3c";
            pen.fillRect(b.x, b.y + i * h, b.w, h);
          }
          for (let i = 0; i < 16; i++) {
            pen.fillStyle = i % 2 ? "#14204a" : "#ffffff";
            pen.fillRect(b.x + b.w * 0.84 + (i % 2) * 14, b.y + (i * b.h) / 16, 14, b.h / 16);
            pen.fillStyle = i % 2 ? "#ffffff" : "#14204a";
            pen.fillRect(b.x + b.w * 0.84 + 14 - (i % 2) * 14, b.y + (i * b.h) / 16, 14, b.h / 16);
          }
          if (asking) return Stage.text("?", b.x + b.w * 0.42, b.y + b.h / 2, 170, "#ffd92e");
          cats.forEach((c, i) => {
            const x = done ? 0.8 - order.indexOf(c) * 0.17 : place(c, t) * 0.84;
            const s = h * 1.25;
            pen.drawImage(photo(c.s, 1.15, true), b.x + b.w * Math.min(x, 1.04) - s / 2, b.y + i * h - s * 0.14 - Math.abs(Math.sin(t * 12 + i)) * 7, s, s);
          });
        },
      };
    },
    sums() {
      const a = 3 + any(5 + hard * 4),
        b = 2 + any(5 + hard * 3),
        c = 1 + any(Math.min(5, a + b - 1)),
        fish = "🐟";
      return {
        q: "How many fish are left?",
        ...numbers(a + b - c),
        watch: 0,
        draw(pen, box, t) {
          const words = [`Bubble has ${a} ${fish}`, `finds ${b} more`, `and eats ${c}`];
          words.forEach((w, i) => Stage.text(w, box.x + box.w / 2, box.y + box.h * (0.2 + i * 0.3), Math.min(64, t * 220 - i * 50 > 0 ? 64 : 0) || 1, ["#fff", "#8fecc6", "#ffb3bd"][i]));
        },
      };
    },
  };
  // ---- the running order -------------------------------------------------
  const custom = typeof Deck !== "undefined" ? Deck.take() : null;
  let old = [];
  try {
    old = JSON.parse(localStorage.getItem("bubble-games-asked") || "[]");
  } catch {}
  if (!Array.isArray(old)) old = [];
  const pool = G.season === "xmas" ? [...mix(winter).slice(0, 9), ...mix(facts).slice(0, 14)] : facts;
  const fresh = (list, n) => [...mix(list.filter((f) => !old.includes(f[0]))), ...mix(list)].slice(0, n);
  const trivia = custom ? custom.q : mix([...fresh(pool, 3), ...fresh(slang, 1)]);
  if (!custom) {
    try {
      localStorage.setItem("bubble-games-asked", JSON.stringify([...trivia.map((f) => f[0]), ...old.filter((s) => typeof s === "string")].slice(0, 70)));
    } catch {}
  }
  const visual = mix(Object.keys(shows)).slice(0, 4);
  const TOTAL = custom ? trivia.length : 8;
  let round = -1,
    now = null,
    phase = "wait",
    t0 = 0,
    first = "";
  const LIMIT = [18, 15, 11][G.level];
  const double = () => round === TOTAL - 1;
  function ask() {
    phase = "ask";
    t0 = 0;
    G.newToken();
    for (const p of G.cast) {
      p.pick = null;
      p.guess = [5, 3.2, 1.6][G.level] + Math.random() * 6;
      if (!p.bot) G.ask(p, { l: "choice", q: now.then || now.q, o: now.o, live: "🧠 " + p.score });
    }
    G.sfx.power();
  }
  function next() {
    round++;
    if (round >= TOTAL) return G.done();
    if (!custom && round % 2) now = shows[visual[(round - 1) / 2]]();
    else {
      const [q, right, ...wrong] = trivia[custom ? round : round / 2];
      now = { q, ...options(right, wrong), watch: 0 };
    }
    first = "";
    for (const p of G.cast) p.pick = null;
    if (!now.watch) return ask();
    phase = "watch";
    t0 = 0;
    G.sfx.alert();
    G.newToken();
    for (const p of G.cast) G.view(p, { l: "show", icon: "👀", title: "Eyes on the TV!", note: now.q });
  }
  function reveal() {
    phase = "show";
    t0 = 0;
    let good = 0;
    for (const p of G.cast) {
      p.ok = p.pick === now.a;
      if (p.ok) {
        good++;
        p.streak++;
        const pts = (100 + Math.round(p.quick * 10) * 10 + Math.min(3, p.streak - 1) * 10) * (double() ? 2 : 1);
        G.score(p, pts, { x: p.at, y: 3.5, z: 2.6 });
        G.buzz(p, 80);
      } else p.streak = 0;
      G.view(p, p.ok ? { l: "show", icon: "✅", title: "Correct!", note: p.streak > 1 ? p.streak + " in a row!" : "Clever paws" } : { l: "show", icon: p.pick == null ? "⏰" : "❌", title: p.pick == null ? "Too slow!" : "Not quite", note: "It was " + now.o[now.a] });
    }
    good ? G.sfx.ding() : G.sfx.sad();
    if (good) S.burst(0, 7, 3, { n: 40, color: Props.wraps, speed: 8, size: 0.24, life: 1.6, flat: 0.4 });
  }
  // Same order as the buttons on the phones.
  const tones = ["#e8354a", "#1f8fff", "#e58a00", "#12a75f"];
  function choose(p, i) {
    if (phase !== "ask" || p.pick != null || !(i >= 0 && i < now.o.length)) return;
    p.pick = i;
    p.quick = clamp(1 - t0 / LIMIT, 0, 1);
    first ||= p.id;
    G.sfx.place();
  }
  return {
    seconds: 9999,
    clock: false,
    customDeck: custom,
    unit: (p) => p.score + " pts",
    keys: ["Read the question", "Press 1, 2, 3 or 4 to answer", "Right and fast scores the most"],
    banner: () => (phase === "ask" ? String(Math.max(0, Math.ceil(LIMIT - t0))) : round < 0 ? "" : Math.min(TOTAL, round + 1) + " / " + TOTAL),
    idle(dt, t) {
      for (const p of G.cast) p.rig.animate(t, dt, { happy: true });
    },
    go: next,
    pick: choose,
    play(dt, t) {
      t0 += dt;
      now.clock = (now.clock || 0) + dt;
      if (phase === "watch" && t0 > now.watch) ask();
      else if (phase === "ask") {
        const real = G.cast.filter((p) => !p.away);
        if (t0 > LIMIT || (t0 > 1 && real.every((p) => p.pick != null))) reveal();
      } else if (phase === "show" && t0 > 4) next();
      for (const p of G.cast) {
        p.lamp.visible = phase === "ask" && p.pick != null;
        p.rig.animate(t, dt, { pose: phase === "show" ? (p.ok ? "cheer" : "stun") : "idle", happy: phase !== "show" || p.ok });
      }
    },
    bot(p, dt) {
      if (phase !== "ask" || p.pick != null) return;
      p.guess -= dt;
      if (p.guess > 0) return;
      const wise = Math.random() < [0.4, 0.6, 0.82][G.level];
      choose(p, wise ? now.a : any(now.o.length));
    },
    click(p, x, y) {
      // The answers on the big screen work with a mouse too.
      const w = Math.min(1180, Stage.W - 80),
        i = Math.floor(((x - Stage.W / 2 + w / 2 - 34) / (w - 68)) * (now?.o.length || 0));
      if (y > 496 && y < 608 && i >= 0 && i < now?.o.length) this.pick(p, i);
    },
    draw(pen, W, H) {
      for (const p of G.cast) if (Stage.mine(p)) Stage.tag(p, p.at, 0.6, 4.6);
      if (!now) return;
      const w = Math.min(1180, W - 80),
        x = W / 2 - w / 2,
        y = 92,
        done = phase === "show",
        watching = phase === "watch";
      const b = { x: x + 34, y: y + 108, w: w - 68, h: 268 };
      Stage.panel(x, y, w, 548, "#1b1450f2", 40, double() ? "#ffd92e" : "#ffffff", 7);
      const q = watching || !now.then ? now.q : now.then;
      const open = !now.draw;
      if (double()) Stage.text("DOUBLE POINTS", W / 2, y + 548, 34, "#ffd92e");
      if (custom) Stage.wrap("✍️ " + custom.t, W / 2, y - 24, 30, w - 120, "#ffdf4a", 1);
      Stage.wrap(q, W / 2, open ? y + 195 : y + 58, open ? 66 : 46, w - 90, "#fff", open ? 3 : 2);
      if (now.draw) {
        pen.save();
        pen.beginPath();
        pen.roundRect(b.x, b.y, b.w, watching ? b.h + 134 : b.h, 26);
        pen.fillStyle = "#4b36a8";
        pen.fill();
        pen.clip();
        now.draw(pen, watching ? { ...b, h: b.h + 134 } : b, now.clock || 0, done, phase === "ask");
        pen.restore();
      }
      if (watching) return;
      const k = now.o.length,
        bw = (w - 68 - (k - 1) * 14) / k;
      now.o.forEach((o, i) => {
        const bx = x + 34 + i * (bw + 14),
          by = y + 404,
          right = done && i === now.a;
        pen.globalAlpha = done && !right ? 0.28 : 1;
        Stage.panel(bx, by, bw, 112, tones[i], 24, right ? "#fff" : "#ffffff55", right ? 8 : 4);
        Stage.text(String(i + 1), bx + 26, by + 26, 26, "#ffffffcc");
        Stage.wrap(o, bx + bw / 2, by + 60, 38, bw - 44, "#fff", 2);
        pen.globalAlpha = 1;
        // After the reveal, show who picked what.
        if (done) G.cast.filter((p) => p.pick === i).forEach((p, j, all) => pen.drawImage(Critter.photo(p.slot, p.look, { size: 160 }), bx + bw / 2 + (j - all.length / 2) * 42, by - 40, 52, 52));
      });
      if (phase === "ask") {
        Stage.panel(x + 40, y + 531, (w - 80) * clamp(1 - t0 / LIMIT, 0, 1), 10, t0 > LIMIT - 4 ? "#ff4b5c" : "#8fecc6", 5);
      }
    },
  };
});
