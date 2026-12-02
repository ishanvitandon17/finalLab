
const cities = [
  {name: "Toronto", memories: [
    ["UTM student card", "card.jpg", "I knew what came after every semester. I don’t know what comes after the last one."],
    ["First paycheque", "＄", "I wonder what I’ll buy with my first paycheque."]
  ], ending: "Decision - Stay in Toronto."},
  {name: "Gurgaon", memories: [
    ["Jack", "jack.jpg", "I want to come home to this face, so full of love!"],
    ["Childhood photo", "childhood.jpg", "Papa and I at my birthday party circa 2010 <3."]
  ], ending: "Decision - Move back home."}
];
const items = [
  ["Family photo", "family.jpg", "I’ll hang this up on my wall.", "I’ll be in the next family picture."],
  ["House key", "⚿", "The key to the first place of my own.", "The key to my parents’ home."],
  ["Pancake recipe", "recipe.jpg", "I’ll make my school best friend’s pancake recipe over Facetime with her.", "My school best friend and I make these pancakes for brunch together."]
];

const hint = document.querySelector("#hint");
const progress = document.querySelector("#progress");
const tray = document.querySelector("#tray");
const restart = document.querySelector("#restart");

const boxes = [];
const seen = new Set();
let chosen = null;
let selected = null;
let packed = 0;

function objectButton(name, art) {
  const button = document.createElement("button");
  button.className = "object";

  if (art.endsWith(".jpg")) {
    const photo = document.createElement("img");
    photo.src = "assets/" + art;
    photo.alt = "";
    photo.draggable = false;
    button.append(photo);
  } else {
    const symbol = document.createElement("span");
    symbol.className = "symbol";
    symbol.textContent = art;
    button.append(symbol);
  }

  button.append(name);
  return button;
}

// Build one box for each city.
cities.forEach((city, index) => {
  const box = document.createElement("section");
  box.className = "box";
  box.innerHTML = `
    <button class="lid"></button>
    <div class="contents" hidden></div>
    <p class="note" aria-live="polite"></p>
    <button class="action" hidden></button>
  `;
  document.querySelector("#boxes").append(box);

  const lid = box.querySelector(".lid");
  const contents = box.querySelector(".contents");
  const note = box.querySelector(".note");
  const action = box.querySelector(".action");

  boxes.push({ box, lid, contents, note, action });

  lid.textContent = city.name;
  lid.setAttribute("aria-expanded", "false");

  lid.onclick = () => {
    if (chosen !== null) {
      preview(index);
      return;
    }

    box.classList.add("open");
    contents.hidden = false;
    lid.setAttribute("aria-expanded", "true");

    if (seen.size < 4) {
      hint.textContent = "Select a keepsake to read its memory.";
    }
  };

  city.memories.forEach(([name, art, memory]) => {
    const button = objectButton(name, art);
    contents.append(button);

    button.onclick = () => {
      note.textContent = memory;
      if (chosen !== null) return;

      // A Set counts each keepsake once, even if clicked again.
      seen.add(name);
      button.classList.add("explored");
      button.setAttribute("aria-label", name + ", explored");
      progress.textContent = seen.size + " of 4 keepsakes explored";

      if (seen.size === 4) {
        hint.textContent = "Where will you pack the last three things?";

        boxes.forEach((entry, cityIndex) => {
          entry.action.hidden = false;
          entry.action.textContent = "Choose " + cities[cityIndex].name;
        });
      }
    };
  });

  action.onclick = () => {
    if (chosen === null) {
      chooseCity(index);
    } else if (packed === items.length) {
      closeBox();
    } else {
      pack(index);
    }
  };

  box.onpointerenter = () => preview(index);

  box.ondragover = event => {
    event.preventDefault();
    preview(index);
  };

  box.ondrop = event => {
    event.preventDefault();
    pack(index);
  };
});

function chooseCity(index) {
  chosen = index;
  progress.hidden = true;

  boxes.forEach((entry, cityIndex) => {
    const isChosen = cityIndex === chosen;
    entry.contents.hidden = !isChosen;
    entry.box.classList.toggle("open", isChosen);
    entry.lid.setAttribute("aria-expanded", String(isChosen));
    entry.note.textContent = "";
    entry.action.hidden = true;
  });

  tray.hidden = false;
  hint.textContent =
    "Drag an object over either box to read its meaning, or select it and tap a lid.";
}

items.forEach(([name, art], index) => {
  const button = objectButton(name, art);
  document.querySelector("#items").append(button);
  button.draggable = true;

  function select() {
    selected = { button, index };

    document.querySelectorAll("#items button").forEach(item => {
      item.setAttribute("aria-pressed", String(item === button));
    });

    boxes.forEach(entry => {
      entry.note.textContent = "";
    });

    const action = boxes[chosen].action;
    action.textContent = "Pack " + name.toLowerCase();
    action.hidden = false;
    hint.textContent =
      "Explore either lid, then pack in " + cities[chosen].name + ".";
  }

  button.onclick = select;

  button.ondragstart = event => {
    select();
    event.dataTransfer.setData("text/plain", name);
  };
});

function preview(cityIndex) {
  if (selected === null) return;

  const caption = items[selected.index][2 + cityIndex];
  boxes[cityIndex].note.textContent = caption;
}

function pack(cityIndex) {
  if (selected === null || cityIndex !== chosen) return;

  preview(cityIndex);

  const button = selected.button;
  button.disabled = true;
  button.draggable = false;
  button.removeAttribute("aria-pressed");
  boxes[chosen].contents.append(button);

  selected = null;
  packed++;
  hint.textContent = packed + " of 3 packed.";

  const action = boxes[chosen].action;
  action.hidden = true;

  if (packed === items.length) {
    tray.hidden = true;
    action.textContent = "Close the lid";
    action.hidden = false;
    action.focus();
  }
}

function closeBox() {
  const entry = boxes[chosen];

  entry.box.classList.remove("open");
  entry.contents.hidden = true;
  entry.lid.textContent = cities[chosen].ending;
  entry.lid.setAttribute("aria-expanded", "false");
  entry.action.hidden = true;

  boxes.forEach(box => {
    box.note.textContent = "";
    box.lid.disabled = true;
  });

  hint.textContent = "The other box stays on the table.";
  restart.hidden = false;
  restart.focus();
}

restart.onclick = () => location.reload();