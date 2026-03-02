// ==========================================
// 1. VARIABEL & SISTEM LOADING
// ==========================================
let health = 100;
let pukCount = 0;
let isGameOver = false;
let furnitureHP = {}; 

// Animasi Loading di Awal
let progress = 0;
const loadingInterval = setInterval(() => {
    progress += Math.random() * 15;
    if (progress >= 100) {
        progress = 100;
        clearInterval(loadingInterval);
        document.getElementById('loading').classList.add('hidden');
        document.getElementById('start').classList.remove('hidden');
        initFurnitureHP(); 
    }
    document.getElementById('bar-fill').style.width = progress + "%";
    document.getElementById('percent').innerText = Math.floor(progress) + "%";
}, 100);

// Inisialisasi Darah Furniture (3 Klik)
function initFurnitureHP() {
    const allObjects = document.querySelectorAll('.obj:not(.window-frame)');
    allObjects.forEach((obj, index) => {
        furnitureHP[index] = 3; 
        obj.setAttribute('data-id', index);
        obj.style.display = "block";
        obj.style.opacity = "1";
        obj.style.transform = "none";
    });
}

function goGame() {
    document.getElementById('start').classList.add('hidden');
    document.getElementById('game').classList.remove('hidden');
}

// ==========================================
// 2. SISTEM PENGHANCURAN (DENGAN DETAIL SFX)
// ==========================================
function destroy(el, event) {
    if (isGameOver || el.style.display === "none") return;

    const id = el.getAttribute('data-id');
    const sfxBreak = document.getElementById('sfx-break');
    if (sfxBreak) { sfxBreak.currentTime = 0; sfxBreak.play().catch(()=>{}); }
    if (navigator.vibrate) navigator.vibrate(30);

    furnitureHP[id]--;

    const color = window.getComputedStyle(el).backgroundColor;
    const clickX = event.clientX || (event.touches ? event.touches[0].clientX : 0);
    const clickY = event.clientY || (event.touches ? event.touches[0].clientY : 0);
    
    for (let i = 0; i < 5; i++) { createParticle(clickX, clickY, color); }

    if (furnitureHP[id] > 0) {
        el.animate([
            { transform: 'translateX(-4px)' },
            { transform: 'translateX(4px)' },
            { transform: 'translateX(0)' }
        ], { duration: 100 });
        return; 
    }

    // HANCUR TOTAL
    for (let i = 0; i < 15; i++) { createParticle(clickX, clickY, color); }
    el.style.pointerEvents = "none";
    el.style.transition = "0.25s ease-in";
    el.style.opacity = "0";
    el.style.transform = "scale(1.5) rotate(20deg)";

    setTimeout(() => { 
        el.style.display = "none"; 
        updateMoodBar();
    }, 250);
}

function updateMoodBar() {
    const allObjects = document.querySelectorAll('.obj:not(.window-frame)');
    const remaining = Array.from(allObjects).filter(obj => obj.style.display !== "none").length;
    health = (remaining / allObjects.length) * 100;
    const moodBar = document.getElementById('mood-bar');
    moodBar.style.width = health + "%";

    if (health < 60) moodBar.style.background = "#ffd93d"; 
    if (remaining <= 0) {
        health = 0;
        moodBar.style.width = "0%";
        winGame();
    }
}

function createParticle(x, y, color) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.backgroundColor = color;
    p.style.left = x + 'px';
    p.style.top = y + 'px';
    document.body.appendChild(p);
    const destX = (Math.random() - 0.5) * 200;
    const destY = (Math.random() - 0.5) * 200;
    p.animate([{ transform: 'translate(0, 0)', opacity: 1 }, { transform: `translate(${destX}px, ${destY}px)`, opacity: 0 }], { duration: 600 });
    setTimeout(() => p.remove(), 600);
}

// ==========================================
// 3. KASIH COKLAT & FEEDING (SFX EAT)
// ==========================================
function winGame() {
    isGameOver = true;
    document.getElementById('mood-bar').style.background = "#6bcb77";
    document.querySelector('.quest').innerText = "Quest: Kasih Coklat! 🍫";
    document.getElementById('bubble').innerText = "Mau Coklat.. 🥺";
    document.getElementById('bubble').classList.remove('hidden');
    document.getElementById('choco-box').classList.remove('hidden');
    document.getElementById('chocolate').style.display = "block";
}

function dragChoco(e) {
    e.preventDefault();
    let touch = e.touches[0];
    let choco = document.getElementById('chocolate');
    choco.style.left = touch.clientX - 25 + "px";
    choco.style.top = touch.clientY - 25 + "px";

    let hRect = document.getElementById('hamster').getBoundingClientRect();
    if (touch.clientX > hRect.left && touch.clientX < hRect.right &&
        touch.clientY > hRect.top && touch.clientY < hRect.bottom) {
        feed();
    }
}

function feed() {
    const choco = document.getElementById('chocolate');
    if (choco.style.display === "none") return;
    choco.style.display = "none";
    
    // SUARA MAKAN
    const sfxEat = document.getElementById('sfx-eat');
    if (sfxEat) { sfxEat.play().catch(()=>{}); }

    document.getElementById('bubble').innerText = "Yummy! ❤️";
    setTimeout(() => { document.getElementById('choice-modal').classList.remove('hidden'); }, 1500);
}

// ==========================================
// 4. CABANG AKSI (RESET VS PUAS)
// ==========================================

function actionBelum() {
    document.getElementById('choice-modal').classList.add('hidden');
    document.getElementById('bubble').innerText = "Sabar ya, aku rapihin lagi... 🧹";
    
    // Matikan suara tidur/ngorok jika ada
    const lullaby = document.getElementById('sfx-lullaby');
    const snore = document.getElementById('sfx-snore');
    if (lullaby) { lullaby.pause(); lullaby.currentTime = 0; }
    if (snore) { snore.pause(); snore.currentTime = 0; }

    // Suara Merapikan
    const sfxClean = document.getElementById('sfx-clean');
    if (sfxClean) { sfxClean.play().catch(()=>{}); }

    setTimeout(() => {
        isGameOver = false; health = 100; pukCount = 0;
        document.getElementById('mood-bar').style.width = "100%";
        document.getElementById('mood-bar').style.background = "#ff4d4d";
        document.getElementById('choco-box').classList.add('hidden');
        document.getElementById('bubble').classList.add('hidden');
        document.querySelector('.quest').innerText = "Quest: Hancurkan Barang! 🔨";
        
        const allObjects = document.querySelectorAll('.obj');
        allObjects.forEach((obj) => {
            obj.getAnimations().forEach(anim => anim.cancel());
            obj.style.display = "block";
            obj.style.opacity = "1";
            obj.style.transform = "none";
            obj.style.pointerEvents = "auto";
            obj.style.transition = "none";
            if(!obj.classList.contains('window-frame')) {
                furnitureHP[obj.getAttribute('data-id')] = 3;
            }
        });

        const container = document.getElementById('hamster-container');
        container.style.left = "10px"; 
        const hamster = document.getElementById('hamster');
        hamster.classList.remove('sleeping');
        hamster.style.animation = "angry-shake 0.2s infinite"; 
    }, 2000);
}

function actionPuas() {
    document.getElementById('choice-modal').classList.add('hidden');
    const container = document.getElementById('hamster-container');
    document.getElementById('bubble').innerText = "Sini puk-puk aku.. 🥺";
    
    // SUARA JALAN
    const sfxWalk = document.getElementById('sfx-walk');
    if (sfxWalk) { sfxWalk.play().catch(()=>{}); }

    container.classList.add('walking');
    container.style.left = "40%"; 
    
    setTimeout(() => {
        container.classList.remove('walking');
        // MATIKAN SUARA JALAN
        if (sfxWalk) { sfxWalk.pause(); sfxWalk.currentTime = 0; }
        document.querySelector('.quest').innerText = "Quest: Puk-puk Hamster! 👋";
    }, 3000);
}

// ==========================================
// 5. MEKANIK PUK-PUK & TIDUR (SFX SNORE)
// ==========================================
function pukpuk() {
    const container = document.getElementById('hamster-container');
    if (container.style.left !== "40%") return;

    pukCount++;
    const hamster = document.getElementById('hamster');
    hamster.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.1)' }, { transform: 'scale(1)' }], { duration: 200 });

    if (pukCount >= 5) {
        hamster.classList.add('sleeping');
        hamster.style.animation = "none"; 
        const snot = document.getElementById('snot');
        if (snot) { snot.classList.remove('hidden'); }
        document.getElementById('bubble').innerText = "Hoammm.. Zzz.. 😴";
        document.querySelector('.quest').innerText = "Mission Accomplished! ❤️";

        // SUARA TIDUR & NGOROK
        const lullaby = document.getElementById('sfx-lullaby');
        const snore = document.getElementById('sfx-snore');
        if (lullaby) { lullaby.volume = 0.5; lullaby.play().catch(()=>{}); }
        if (snore) { snore.volume = 0.2; snore.play().catch(()=>{}); }

        setTimeout(() => { document.getElementById('final-msg').classList.remove('hidden'); }, 1500);
    }
}
