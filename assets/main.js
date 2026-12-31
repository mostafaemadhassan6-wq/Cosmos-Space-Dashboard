const LAUNCH_URL = "https://lldev.thespacedevs.com/2.3.0/launches/upcoming/?limit=10&mode=detailed";
const PLANETS_URL = "https://solar-system-opendata-proxy.vercel.app/api/planets";

const side = document.getElementById("side");
const menu = document.getElementById("menu");
const dateInput = document.getElementById("date");
const dateText = document.getElementById("dateText");
const loadBtn = document.getElementById("load");
const todayBtn = document.getElementById("todayBtn");
const media = document.getElementById("media");
const title = document.getElementById("title");
const when = document.getElementById("when");
const desc = document.getElementById("desc");
const details = document.getElementById("details");
const sub = document.getElementById("sub");
const count = document.getElementById("count");
const featured = document.getElementById("featured");
const grid = document.getElementById("grid");
const picker = document.getElementById("picker");
const tableRows = document.getElementById("rows");
const planetBox = document.getElementById("planet");
const modal = document.getElementById("modal");
const fullBtn = document.querySelector(".overlay button");

let fullImage = "";
const allLaunches = [];

const heart = '<button class="btn like"><i class="fa-regular fa-heart"></i></button>';

async function getData(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Error " + response.status);
  }
  const data = await response.json();
  return data;
}

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];


function formatDate(date) {
  const year = date.slice(0, 4);
  const month = Number(date.slice(5, 7));
  const day = Number(date.slice(8, 10));
  return `${months[month - 1]} ${day}, ${year}`;
}

function row(key, value) {
  return `<div><dt>${key}</dt><dd>${value}</dd></div>`;
}

/* ================ Buttons ================ */
function activateHearts(box) {
  const hearts = box.querySelectorAll(".like");
  for (let i = 0; i < hearts.length; i++) {
    hearts[i].addEventListener("click", function (e) {
      e.currentTarget.classList.toggle("liked");
    });
  }
}

function showDetails(launch) {
  modal.innerHTML = `
    <h3>${launch.name}</h3>
    ${row("Agency", launch.agency)}
    ${row("Rocket", launch.rocket)}
    ${row("Date", launch.date)}
    ${row("Time", launch.time)}
    ${row("Location", launch.place)}
    <p>${launch.text}</p>
    <button class="btn primary w-100">Close</button>`;

  modal.querySelector("button").addEventListener("click", function () {
    modal.close();
  });
  modal.showModal();
}

function activateDetails(box) {
  const buttons = box.querySelectorAll("[data-i]");
  for (let i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener("click", function (e) {
      showDetails(allLaunches[e.currentTarget.getAttribute("data-i")]);
    });
  }
}

/* ================ Navigation ================ */
function showSection(id) {
  const sections = document.querySelectorAll("section");
  for (let i = 0; i < sections.length; i++) {
    if (sections[i].id == id) {
      sections[i].classList.add("show");
    } else {
      sections[i].classList.remove("show");
    }
  }

  const links = document.querySelectorAll("nav a");
  for (let i = 0; i < links.length; i++) {
    if (links[i].getAttribute("href") == "#" + id) {
      links[i].classList.add("active");
    } else {
      links[i].classList.remove("active");
    }
  }

  side.classList.remove("open");
}

const navLinks = document.querySelectorAll("nav a");
for (let i = 0; i < navLinks.length; i++) {
  navLinks[i].addEventListener("click", function (e) {
    e.preventDefault();
    showSection(e.currentTarget.getAttribute("href").replace("#", ""));
  });
}

menu.addEventListener("click", function () {
  side.classList.toggle("open");
});

/* ================ Today in Space ================ */
const now = new Date();
let month = now.getMonth() + 1;
let day = now.getDate();
if (month < 10) {
  month = "0" + month;
}
if (day < 10) {
  day = "0" + day;
}
const today = `${now.getFullYear()}-${month}-${day}`;

function setDate(date) {
  dateInput.value = date;
  dateText.textContent = formatDate(date);
}

async function loadImage(date) {
  media.innerHTML = '<i class="fa-solid fa-spinner fa-spin fa-2x blue"></i>';
  title.textContent = "Loading...";
  when.textContent = "Loading...";
  desc.textContent = "Loading description...";
  details.innerHTML = row("Date", "Loading...") + row("Media Type", "Image") + row("Source", "NASA APOD");

  fullImage = "";

  try {
    const base = "https://science.nasa.gov/wp-json/wp/v2/apod-basic";
    let data;

    if (date) {
     
      const shortDate = date.slice(2).replaceAll("-", "");
      data = await getData(`${base}/${shortDate}`);
    } else {
      const list = await getData(`${base}?per_page=1`);
      data = list[0];
    }

    setDate(data.date);
    const longDate = formatDate(data.date);
    sub.textContent = "Astronomy Picture of the Day - " + longDate;
    title.textContent = data.title;
    when.textContent = longDate;

    
    desc.innerHTML = data.explanation;
    desc.textContent = desc.textContent.replace("Explanation:", "").trim();

    if (data.media_type == "image") {
      fullImage = data.hdurl;
      media.innerHTML = `<img src="${data.hdurl}" alt="APOD image">`;
    } else {
      fullImage = data.url;
      media.innerHTML = `<a class="btn" target="_blank" href="${data.url}">Watch on NASA</a>`;
    }

    details.innerHTML = row("Date", longDate) + row("Media Type", data.media_type) + row("Source", "NASA APOD");
  } catch (error) {
    console.log(error);
    media.innerHTML = `<div class="fail"><i class="fa-solid fa-triangle-exclamation"></i><p>Failed to load today's image</p><small>Please try again later</small></div>`;
  }
}

fullBtn.addEventListener("click", function () {
  if (fullImage) {
    window.open(fullImage, "_blank");
  }
});

dateInput.max = today;

dateInput.addEventListener("change", function () {
  if (dateInput.value) {
    setDate(dateInput.value);
  } else {
    setDate(today);
  }
});

loadBtn.addEventListener("click", function () {
  loadImage(dateInput.value);
});

todayBtn.addEventListener("click", function () {
  setDate(today);
  loadImage(today);
});

/* ================ Launches ================ */

function getLaunchInfo(item) {
  const launch = {
    name: item.name,
    status: "N/A",
    agency: "N/A",
    rocket: "N/A",
    place: "N/A",
    country: "N/A",
    text: "No description available.",
    img: "assets/images/launch-placeholder.png",
    date: formatDate(item.net),
    time: item.net.slice(11, 16) + " UTC",
    days: Math.ceil((new Date(item.net) - new Date()) / (1000 * 60 * 60 * 24)),
  };

  if (launch.days < 0) {
    launch.days = 0;
  }
  if (item.status) {
    launch.status = item.status.abbrev;
  }
  if (item.launch_service_provider) {
    launch.agency = item.launch_service_provider.name;
  }
  if (item.rocket && item.rocket.configuration) {
    launch.rocket = item.rocket.configuration.name;
  }
  if (item.pad && item.pad.location) {
    launch.place = item.pad.location.name;
  }
  if (item.pad && item.pad.country) {
    launch.country = item.pad.country.name;
  }
  if (item.mission && item.mission.description) {
    launch.text = item.mission.description;
  }
  if (item.image && item.image.image_url) {
    launch.img = item.image.image_url;
  }

  return launch;
}

function tile(icon, key, value) {
  return `<div class="tile"><small><i class="fa-solid ${icon}"></i> ${key}</small><b>${value}</b></div>`;
}

function displayFeatured(launch) {
  featured.innerHTML = `
    <div class="card">
      <div class="row g-4">
        <div class="col-lg-6">
          <span class="badge"><i class="fa-solid fa-star"></i> Featured Launch</span>
          <span class="badge">${launch.status}</span>
          <h3>${launch.name}</h3>
          <p><i class="fa-solid fa-building"></i> ${launch.agency} &nbsp; <i class="fa-solid fa-rocket"></i> ${launch.rocket}</p>
          <div class="days">
            <i class="fa-solid fa-clock fa-lg blue"></i>
            <div><b>${launch.days}</b><small>Days Until Launch</small></div>
          </div>
          <div class="tiles">
            ${tile("fa-calendar", "Launch Date", launch.date)}
            ${tile("fa-clock", "Launch Time", launch.time)}
            ${tile("fa-location-dot", "Location", launch.place)}
            ${tile("fa-earth-americas", "Country", launch.country)}
          </div>
          <p>${launch.text}</p>
          <div class="actions">
            <button class="btn primary view" data-i="0"><i class="fa-solid fa-circle-info"></i> View Full Details</button>
            ${heart}
            <button class="btn bell"><i class="fa-solid fa-bell"></i></button>
          </div>
        </div>
        <div class="col-lg-6"><img class="shot" src="${launch.img}" alt="launch image"></div>
      </div>
    </div>`;

  featured.querySelector(".bell").addEventListener("click", function (e) {
    e.currentTarget.classList.toggle("primary");
  });
  activateHearts(featured);
  activateDetails(featured);
}

function displayLaunches(list) {
  let cartona = "";
 
  for (let i = 1; i < list.length; i++) {
    cartona += `
      <div class="col">
        <article class="card launch h-100">
          <div class="pic"><img src="${list[i].img}" alt="launch image"><span>${list[i].status}</span></div>
          <div class="body">
            <h4>${list[i].name}</h4>
            <p><i class="fa-solid fa-building"></i> ${list[i].agency}</p>
            <ul>
              <li><i class="fa-solid fa-calendar"></i>${list[i].date}</li>
              <li><i class="fa-solid fa-clock"></i>${list[i].time}</li>
              <li><i class="fa-solid fa-rocket"></i>${list[i].rocket}</li>
              <li><i class="fa-solid fa-location-dot"></i>${list[i].place}</li>
            </ul>
            <div class="actions"><button class="btn" data-i="${i}">Details</button>${heart}</div>
          </div>
        </article>
      </div>`;
  }
  grid.innerHTML = cartona;
  activateHearts(grid);
  activateDetails(grid);
}

async function loadLaunches() {
  featured.innerHTML = "<p>Loading launches...</p>";
  try {
    const response = await getData(LAUNCH_URL);
    const data = response.results;

    for (let i = 0; i < data.length; i++) {
      allLaunches.push(getLaunchInfo(data[i]));
    }

    count.textContent = allLaunches.length + " Launches";
    displayFeatured(allLaunches[0]);
    displayLaunches(allLaunches);
  } catch (error) {
    console.log(error);
    featured.innerHTML = "<p>Failed to load launches. Please try again later.</p>";
  }
}

/* ================ Planets ================ */
const planetsInfo = {
  Mercury: { color: "#6b7280", type: "Terrestrial", text: "Mercury is the smallest planet and the closest to the Sun." },
  Venus: { color: "#fb923c", type: "Terrestrial", text: "Venus is the second planet from the Sun and the hottest in the Solar System." },
  Earth: { color: "#3b82f6", type: "Terrestrial", text: "Earth is the third planet from the Sun and the only astronomical object known to harbor life." },
  Mars: { color: "#ef4444", type: "Terrestrial", text: "Mars is the fourth planet from the Sun, often called the Red Planet." },
  Jupiter: { color: "#fdba74", type: "Gas Giant", text: "Jupiter is the fifth planet from the Sun and the largest in the Solar System." },
  Saturn: { color: "#fde047", type: "Gas Giant", text: "Saturn is the sixth planet from the Sun, famous for its ring system." },
  Uranus: { color: "#22d3ee", type: "Ice Giant", text: "Uranus is the seventh planet from the Sun. It is unique in that it rotates on its side." },
  Neptune: { color: "#2563eb", type: "Ice Giant", text: "Neptune is the eighth and farthest known planet from the Sun." },
};
const planets = [];


function showCircle(img) {
  img.outerHTML = `<span class="globe" style="${img.getAttribute("style")}"></span>`;
}

function planetImage(name) {
  return `<img class="globe" style="--c:${planetsInfo[name].color}" src="assets/images/${name.toLowerCase()}.png" alt="${name}" onerror="showCircle(this)">`;
}

function showPlanet(name) {
  let p;
  for (let i = 0; i < planets.length; i++) {
    if (planets[i].englishName == name) {
      p = planets[i];
    }
  }

  const buttons = document.querySelectorAll("#picker button");
  for (let i = 0; i < buttons.length; i++) {
    if (buttons[i].getAttribute("data-p") == name) {
      buttons[i].classList.add("on");
    } else {
      buttons[i].classList.remove("on");
    }
  }

  const mass = `${p.mass.massValue} × 10^${p.mass.massExponent} kg`;
  let volume = "N/A";
  if (p.vol) {
    volume = `${p.vol.volValue} × 10^${p.vol.volExponent} km³`;
  }
  let moons = 0;
  if (p.moons) {
    moons = p.moons.length;
  }

  planetBox.innerHTML = `
    <div class="col-xl-8">
      <div class="card">
        <div class="hero">
          ${planetImage(name)}
          <div><h2>${name}</h2><p>${p.description || planetsInfo[name].text}</p></div>
          ${heart}
        </div>
        <div class="tiles">
          ${tile("fa-ruler", "Semimajor Axis", (p.semimajorAxis / 1000000).toFixed(1) + "M km")}
          ${tile("fa-circle", "Mean Radius", Math.round(p.meanRadius) + " km")}
          ${tile("fa-weight-hanging", "Mass", mass)}
          ${tile("fa-compress", "Density", p.density.toFixed(2) + " g/cm³")}
          ${tile("fa-rotate", "Orbital Period", p.sideralOrbit.toFixed(2) + " days")}
          ${tile("fa-arrows-rotate", "Rotation Period", Math.abs(p.sideralRotation).toFixed(2) + " hours")}
          ${tile("fa-moon", "Moons", moons)}
          ${tile("fa-arrow-down", "Gravity", p.gravity.toFixed(2) + " m/s²")}
        </div>
      </div>
    </div>
    <div class="col-xl-4">
      <div class="card">
        <h4><i class="fa-solid fa-user-astronaut user-astronaut"></i> Discovery Info</h4>
        <dl>
          ${row("Discovered By", p.discoveredBy || "Known since antiquity")}
          ${row("Discovery Date", p.discoveryDate || "Ancient times")}
          ${row("Body Type", p.bodyType)}
          ${row("Volume", volume)}
        </dl>
      </div>
      <div class="card">
        <h4><i class="fa-solid fa-lightbulb lightbulb"></i> Quick Facts</h4>
        <p><i class="fa-solid fa-check check"></i> Mass: ${mass}</p>
        <p><i class="fa-solid fa-check check"></i> Surface gravity: ${p.gravity} m/s²</p>
        <p><i class="fa-solid fa-check check"></i> Density: ${p.density} g/cm³</p>
        <p><i class="fa-solid fa-check check"></i> Axial tilt: ${p.axialTilt}°</p>
      </div>
      <div class="card">
        <h4><i class="fa-solid fa-satellite satellite"></i> Orbital Characteristics</h4>
        <dl>
          ${row("Perihelion", (p.perihelion / 1000000).toFixed(1) + "M km")}
          ${row("Aphelion", (p.aphelion / 1000000).toFixed(1) + "M km")}
          ${row("Eccentricity", p.eccentricity)}
          ${row("Inclination", p.inclination + "°")}
          ${row("Axial Tilt", p.axialTilt + "°")}
          ${row("Avg Temperature", Math.round(p.avgTemp - 273.15) + "°C")}
          ${row("Escape Velocity", (p.escape / 1000).toFixed(2) + " km/s")}
        </dl>
      </div>
      <button class="btn primary w-100 learn"><i class="fa-solid fa-book"></i> Learn More</button>
    </div>`;

  activateHearts(planetBox);
  planetBox.querySelector(".learn").addEventListener("click", function () {
    let page = name;
    if (name == "Mercury") {
      page = "Mercury_(planet)";
    }
    window.open(`https://en.wikipedia.org/wiki/${page}`, "_blank");
  });
}

function displayPicker() {
  let cartona = "";
  for (let i = 0; i < planets.length; i++) {
    const name = planets[i].englishName;
    const au = (planets[i].semimajorAxis / 149597870.7).toFixed(2);
    cartona += `
      <div class="col">
        <button class="card w-100 h-100 align-items-center" data-p="${name}" style="--c:${planetsInfo[name].color}">
          ${planetImage(name)}<b>${name}</b><small>${au} AU</small>
        </button>
      </div>`;
  }
  picker.innerHTML = cartona;

  const buttons = document.querySelectorAll("#picker button");
  for (let i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener("click", function (e) {
      showPlanet(e.currentTarget.getAttribute("data-p"));
    });
  }
}

function displayTable() {
  const earthMass = 5.97237e24;
  let cartona = "";
  for (let i = 0; i < planets.length; i++) {
    const p = planets[i];
    const info = planetsInfo[p.englishName];
    const au = (p.semimajorAxis / 149597870.7).toFixed(2);
    const diameter = Math.round(p.meanRadius * 2);
    const mass = ((p.mass.massValue * 10 ** p.mass.massExponent) / earthMass).toFixed(3);
    let period = Math.round(p.sideralOrbit) + " days";
    if (p.sideralOrbit >= 365) {
      period = (p.sideralOrbit / 365.25).toFixed(1) + " years";
    }
    let moons = 0;
    if (p.moons) {
      moons = p.moons.length;
    }

    cartona += `
      <tr>
        <td><span class="globe" style="--c:${info.color}"></span><b>${p.englishName}</b></td>
        <td>${au}</td>
        <td>${diameter}</td>
        <td>${mass}</td>
        <td>${period}</td>
        <td>${moons}</td>
        <td><span class="badge ${info.type.split(" ")[0].toLowerCase()}">${info.type}</span></td>
      </tr>`;
  }
  tableRows.innerHTML = cartona;
}

async function loadPlanets() {
  picker.innerHTML = "<p>Loading planets...</p>";
  try {
    const data = await getData(PLANETS_URL);
    const bodies = data.bodies || data.data || data;

    for (let i = 0; i < bodies.length; i++) {
    
      if (planetsInfo[bodies[i].englishName]) {
        planets.push(bodies[i]);
      }
    }

    displayPicker();
    displayTable();
    showPlanet("Earth");
  } catch (error) {
    console.log(error);
    picker.innerHTML = "<p>Failed to load planets. Please try again later.</p>";
  }
}

/* ================ Start ================ */
showSection("today");
setDate(today);
loadImage();
loadLaunches();
loadPlanets();

