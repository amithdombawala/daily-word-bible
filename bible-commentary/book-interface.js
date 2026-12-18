(() => {
  const oldBooks = [
    ["genesis","උත්පත්ති","Genesis",50],["exodus","නික්මයාම","Exodus",40],
    ["leviticus","ලෙවී කථාව","Leviticus",27],["numbers","ගණන් කථාව","Numbers",36],
    ["deuteronomy","ද්විතීය කථාව","Deuteronomy",34],["joshua","යෝෂුවා","Joshua",24],
    ["judges","විනිශ්චයකාරයෝ","Judges",21],["ruth","රූත්","Ruth",4],
    ["1samuel","1 සාමුවෙල්","1 Samuel",31],["2samuel","2 සාමුවෙල්","2 Samuel",24],
    ["1kings","1 රාජාවලිය","1 Kings",22],["2kings","2 රාජාවලිය","2 Kings",25],
    ["1chronicles","1 ලේකම්","1 Chronicles",29],["2chronicles","2 ලේකම්","2 Chronicles",36],
    ["ezra","එස්රා","Ezra",10],["nehemiah","නෙහෙමියා","Nehemiah",13],
    ["esther","එස්තර්","Esther",10],["job","යෝබ්","Job",42],
    ["psalms","ගීතාවලිය","Psalms",150],["proverbs","හිතෝපදේශ","Proverbs",31],
    ["ecclesiastes","දේශනාකාරයා","Ecclesiastes",12],["songofsongs","සලමොන්ගේ ගීතිකාව","Song of Songs",8],
    ["isaiah","යෙසායා","Isaiah",66],["jeremiah","යෙරෙමියා","Jeremiah",52],
    ["lamentations","විලාප ගී","Lamentations",5],["ezekiel","එසකියෙල්","Ezekiel",48],
    ["daniel","දානියෙල්","Daniel",12],["hosea","හොෂෙයා","Hosea",14],
    ["joel","යෝවෙල්","Joel",3],["amos","ආමොස්","Amos",9],
    ["obadiah","ඔබදියා","Obadiah",1],["jonah","යෝනා","Jonah",4],
    ["micah","මීකා","Micah",7],["nahum","නාහුම්","Nahum",3],
    ["habakkuk","හබක්කුක්","Habakkuk",3],["zephaniah","ශෙපනියා","Zephaniah",3],
    ["haggai","හග්ගයි","Haggai",2],["zechariah","සෙකරියා","Zechariah",14],
    ["malachi","මලාකි","Malachi",4]
  ];
  const newBooks = [
    ["matthew","මතෙව්","Matthew",28],["mark","මාර්ක්","Mark",16],
    ["luke","ලූක්","Luke",24],["john","යොහන්","John",21],
    ["acts","ක්‍රියා","Acts",28],["romans","රෝම","Romans",16],
    ["1corinthians","1 කොරින්ති","1 Corinthians",16],["2corinthians","2 කොරින්ති","2 Corinthians",13],
    ["galatians","ගලාති","Galatians",6],["ephesians","එපීස","Ephesians",6],
    ["philippians","පිලිප්පි","Philippians",4],["colossians","කොලොස්සි","Colossians",4],
    ["1thessalonians","1 තෙසලෝනික","1 Thessalonians",5],["2thessalonians","2 තෙසලෝනික","2 Thessalonians",3],
    ["1timothy","1 තිමෝති","1 Timothy",6],["2timothy","2 තිමෝති","2 Timothy",4],
    ["titus","තීතස්","Titus",3],["philemon","පිලෙමොන්","Philemon",1],
    ["hebrews","හෙබ්‍රෙව්","Hebrews",13],["james","යාකොබ්","James",5],
    ["1peter","1 පේතෘස්","1 Peter",5],["2peter","2 පේතෘස්","2 Peter",3],
    ["1john","1 යොහන්","1 John",5],["2john","2 යොහන්","2 John",1],
    ["3john","3 යොහන්","3 John",1],["jude","යූද්","Jude",1],
    ["revelation","එළිදරව්","Revelation",22]
  ];
  const oldGrid = document.getElementById("oldTestamentBooks");
  const newGrid = document.getElementById("newTestamentBooks");
  function addBookCards(target, books, available) {
    books.forEach(([slug, sinhala, english, chapters]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "book-card";
      button.innerHTML = '<span class="book-card-name"></span><span class="book-card-en"></span><span class="book-card-meta"></span>';
      button.querySelector(".book-card-name").textContent = sinhala;
      button.querySelector(".book-card-en").textContent = english;
      const bookReady = available || !!studies[slug + "-1"];
      if (!bookReady) button.classList.add("book-card-soon");
      button.querySelector(".book-card-meta").textContent = bookReady ? chapters + " පරිච්ඡේද" : chapters + " පරිච්ඡේද · ඉක්මනින්";
      button.disabled = !bookReady;
      if (bookReady) {
        button.addEventListener("click", () => {
          bookSelect.value = slug;
          updateChapterOptions();
          chapterSelect.value = "1";
          document.querySelectorAll(".book-card").forEach(card => card.classList.remove("book-card-active"));
          button.classList.add("book-card-active");
          // Wait for the mobile/desktop book list to finish closing, then scroll the whole
          // chapter-control bar into a predictable position in the viewport.
          window.setTimeout(() => {
            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                const controls = chapterSelect.closest(".controls");
                chapterSelect.focus({ preventScroll: true });
                const target = controls.getBoundingClientRect().top + window.scrollY - 16;
                window.scrollTo({ top: Math.max(0, target), behavior: "smooth" });
              });
            });
          }, 350);
        });
      }
      target.appendChild(button);
    });
  }
  addBookCards(oldGrid, oldBooks, true);
  addBookCards(newGrid, newBooks, false);

  // Keep book/chapter controls reachable while browsing long book lists.
  const navigationStyle = document.createElement("style");
  navigationStyle.textContent = `
    .controls{position:sticky;top:8px;z-index:30;box-shadow:0 5px 16px #20382e20}
    #backToTop{position:fixed;right:18px;bottom:20px;z-index:1000;width:48px;height:48px;border:0;border-radius:50%;background:#20382e;color:#fff8e8;font-size:25px;font-weight:800;box-shadow:0 5px 18px #14291e55;cursor:pointer;display:none;align-items:center;justify-content:center}
    #backToTop.visible{display:flex}
    #backToTop:focus-visible{outline:3px solid #c39a54;outline-offset:3px}
    @media(max-width:600px){#backToTop{right:14px;bottom:16px;width:46px;height:46px}}
  `;
  document.head.appendChild(navigationStyle);
  const backToTop = document.createElement("button");
  backToTop.id = "backToTop";
  backToTop.type = "button";
  backToTop.setAttribute("aria-label", "පිටුවේ ඉහළට යන්න");
  backToTop.title = "ඉහළට යන්න";
  backToTop.textContent = "↑";
  document.body.appendChild(backToTop);
  const updateBackToTop = () => backToTop.classList.toggle("visible", window.scrollY > 350);
  window.addEventListener("scroll", updateBackToTop, { passive: true });
  updateBackToTop();
  backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
})();