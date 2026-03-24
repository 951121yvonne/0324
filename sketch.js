// ... 前方的 HTML 與 CSS 保持不變 ...

let allWeeds = [];
let stones = []; // 新增：儲存石頭資料

function setup() {
    let canvas = createCanvas(windowWidth, windowHeight);
    canvas.parent('p5-canvas-container');
    initAquarium();
}

function initAquarium() {
    allWeeds = [];
    stones = []; // 初始化石頭

    // 1. 生成底部的石頭 (由下往上疊兩層)
    let stoneCount = width / 10; 
    for (let i = 0; i < stoneCount; i++) {
        stones.push({
            x: random(-50, width + 50),
            y: random(height - 40, height + 20),
            w: random(40, 80),
            h: random(20, 40),
            clr: color(random(100, 150), random(90, 130), 80, 230), // 偏土黃/灰色
            rot: random(TWO_PI)
        });
    }

    // 2. 初始化水草 (這部分維持原本的茂密邏輯)
    let totalCount = width / 6; 
    for (let i = 0; i < totalCount; i++) {
        let x = random(width);
        let typeRand = random();
        let type = (typeRand > 0.7) ? (typeRand > 0.85 ? 'wide' : 'red') : 'thin';
        let hBase = random(height * 0.3, height * 0.8);
        
        allWeeds.push({
            x: x, rid: random(5000), h: hBase, type: type,
            clr: getWeedColor(type), offset: random(TWO_PI), speed: random(0.01, 0.015)
        });
    }
    allWeeds.sort((a, b) => b.h - a.h);
}

function draw() {
    clear(); 

    // --- 第一層：繪製石頭 (背景層石頭) ---
    drawStones(0.8); // 稍微暗一點

    // --- 第二層：繪製水草 ---
    for (let w of allWeeds) {
        drawDenseWeed(w);
    }

    // --- 第三層：繪製前景石頭 (蓋在水草根部，增加真實感) ---
    drawStones(1.0);
}

function drawStones(brightnessMult) {
    push();
    noStroke();
    for (let s of stones) {
        // 模擬光影：石頭邊緣加一點深色陰影
        fill(red(s.clr) * brightnessMult, green(s.clr) * brightnessMult, blue(s.clr) * brightnessMult);
        
        push();
        translate(s.x, s.y);
        rotate(s.rot);
        ellipse(0, 0, s.w, s.h);
        
        // 石頭上的高光 (讓石頭看起來更圓潤)
        fill(255, 255, 255, 30);
        ellipse(-s.w/4, -s.h/4, s.w/3, s.h/3);
        pop();
    }
    pop();
}

// ... 這裡保留原本的 getWeedColor 和 drawDenseWeed 函式 ...
// (為了節省篇幅，函式內容與上一版相同)

function getWeedColor(type) {
    if (type === 'red') return color(random(180, 240), random(50, 80), 80, 180);
    if (type === 'wide') return color(random(140, 190), 230, 100, 160);
    return color(random(40, 90), random(180, 240), 70, 190);
}

function drawDenseWeed(w) {
    push();
    noFill();
    stroke(w.clr);
    let segments = 12;
    let step = w.h / segments;
    beginShape();
    curveVertex(w.x, height);
    for (let i = 0; i <= segments; i++) {
        let y = height - (i * step);
        let stiffness = map(i, 0, 4, 0, 1, true);
        let time = frameCount * w.speed + w.offset;
        let nx = noise(i * 0.2, time, w.rid * 0.01) - 0.5;
        let dx = nx * 180 * stiffness;
        let curX = w.x + dx;
        let weight = (w.type === 'wide') ? map(i, 0, segments, 25, 4) : map(i, 0, segments, 12, 1);
        strokeWeight(weight);
        curveVertex(curX, y);
        if (i > 3 && i % 3 === 0) {
            push();
            strokeWeight(weight * 0.6);
            let leafSide = (i % 2 === 0) ? 1 : -1;
            line(curX, y, curX + (leafSide * 20 * stiffness), y - 15);
            pop();
        }
    }
    curveVertex(w.x, height - w.h);
    endShape();
    pop();
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
    initAquarium();
}