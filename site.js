// Where teachers can reach the maker, as { text, url }. Hidden while null.
const CONTACT = { text: "ทัก Facebook ของผู้จัดทำ", url: "https://www.facebook.com/chinnawat.boonlok" };

const REPOSITORY = "FIFTEEN012/krucontrol-releases";
const NEEDS = "Windows 10 และ 11 แบบ 64 บิต";

function each(selector, act) {
  document.querySelectorAll(selector).forEach(act);
}

// The installer's name changes with each Release, so GitHub is asked for it.
// Until it answers, and if it cannot, the buttons lead to the releases page.
async function showLatestRelease() {
  if (!document.querySelector("[data-download]")) return;
  let answer, release;
  try {
    answer = await fetch(`https://api.github.com/repos/${REPOSITORY}/releases/latest`);
    if (answer.ok) release = await answer.json();
  } catch {
    return;
  }
  if (answer.status === 404) {
    each("[data-download]", box => {
      const link = box.querySelector("[data-link]");
      link.removeAttribute("href");
      link.textContent = "เปิดให้ดาวน์โหลดเร็วๆ นี้";
    });
    return;
  }
  const installer = release?.assets?.find(asset => asset.name.endsWith("_x64-setup.exe"));
  if (!installer) return;
  const date = new Date(release.published_at).toLocaleDateString("th-TH", { dateStyle: "long" });
  const size = (installer.size / 1048576).toFixed(1);
  const version = release.tag_name.replace(/^v/, "");
  each("[data-download]", box => {
    box.querySelector("[data-link]").href = installer.browser_download_url;
    box.querySelector("[data-meta]").textContent = `รุ่น ${version} วันที่ ${date} ขนาด ${size} MB สำหรับ ${NEEDS}`;
  });
  if (release.body) {
    each("[data-notes]", notes => {
      notes.textContent = `มีอะไรใหม่\n${release.body.trim()}`;
      notes.hidden = false;
    });
  }
}

// A pretend classroom to try the teacher's buttons on.
function startLab() {
  const lab = document.getElementById("lab");
  if (!lab) return;
  const said = lab.querySelector("[data-said]");
  const states = {
    lock: ["ล็อกอยู่", "ล็อกหน้าจอ 12 เครื่องแล้ว"],
    message: ["พักสายตา 1 นาที", "ส่งข้อความถึง 12 เครื่องแล้ว"],
    broadcast: ["จอครู", "นักเรียนเห็นจอครูอยู่"],
    reset: ["", "ปลดล็อกแล้ว นักเรียนใช้เครื่องต่อได้"],
  };
  for (let n = 1; n <= 12; n++) {
    const seat = document.createElement("li");
    seat.className = n === 5 ? "seat hand" : "seat";
    const screen = document.createElement("div");
    screen.className = "screen";
    for (let line = 0; line < 6; line++) {
      const bar = document.createElement("i");
      bar.style.top = `${22 + line * 12}%`;
      bar.style.width = `${22 + (line * 23 + n * 31) % 48}%`;
      screen.append(bar);
    }
    screen.append(document.createElement("b"));
    const name = document.createElement("span");
    name.textContent = `PC-${String(n).padStart(2, "0")}`;
    if (n === 5) {
      const hand = document.createElement("em");
      hand.textContent = "ยกมือ";
      name.append(hand);
    }
    seat.append(screen, name);
    lab.querySelector("[data-seats]").append(seat);
  }
  lab.querySelectorAll("[data-do]").forEach(button => {
    button.addEventListener("click", () => {
      const [onScreen, status] = states[button.dataset.do];
      lab.dataset.state = button.dataset.do;
      lab.querySelectorAll(".screen b").forEach(cover => { cover.textContent = onScreen; });
      said.textContent = status;
      lab.querySelectorAll("[data-do]").forEach(other => {
        other.setAttribute("aria-pressed", String(other === button && other.dataset.do !== "reset"));
      });
    });
  });
  lab.hidden = false;
}

function showContact() {
  const section = document.getElementById("contact");
  if (!section || !CONTACT) return;
  const link = section.querySelector("[data-contact]");
  link.href = CONTACT.url;
  link.textContent = CONTACT.text;
  section.hidden = false;
}

// The guide's contents list: marks where the reader is, and folds away on a phone.
function startGuide() {
  const contents = document.querySelector(".docnav");
  if (!contents) return;
  const links = [...contents.querySelectorAll("a")];
  const targets = links.map(link => document.getElementById(link.hash.slice(1)));
  const here = contents.querySelector("[data-here]");
  const narrow = matchMedia("(max-width: 860px)");
  const fold = () => { contents.open = !narrow.matches; };
  narrow.addEventListener("change", fold);
  fold();
  links.forEach(link => link.addEventListener("click", () => {
    if (narrow.matches) contents.open = false;
  }));
  const mark = () => {
    // The last heading that has passed the top; at the very end, the last one.
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
    let current = 0;
    targets.forEach((target, index) => {
      if (atEnd || target.getBoundingClientRect().top <= 140) current = index;
    });
    // Near the end a chosen heading cannot reach the top: keep it marked while it shows.
    const chosen = links.findIndex(link => link.hash === location.hash);
    if (atEnd && chosen >= 0 && targets[chosen].getBoundingClientRect().top >= 0) current = chosen;
    links.forEach((link, index) => {
      if (index === current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    here.textContent = links[current].textContent;
  };
  addEventListener("scroll", mark, { passive: true });
  addEventListener("resize", mark);
  mark();
}

startGuide();
startLab();
showContact();
showLatestRelease();
