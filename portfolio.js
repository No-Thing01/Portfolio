const navbar = document.getElementById('navbar');
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('section[id]');

window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
    let current = '';
    sections.forEach(s => { if (window.scrollY >= s.offsetTop - 100) current = s.id; });
    navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === `#${current}`));
}, { passive: true });

const navToggle = document.getElementById('nav-toggle');
const navLinksContainer = document.querySelector('.nav-links');
navToggle.addEventListener('click', () => {
    const isOpen = navLinksContainer.style.display === 'flex';
    if (isOpen) { navLinksContainer.removeAttribute('style'); }
    else {
        Object.assign(navLinksContainer.style, {
            display: 'flex', flexDirection: 'column', position: 'absolute',
            top: '70px', left: '0', right: '0',
            background: 'rgba(7,10,18,0.95)', padding: '16px',
            borderBottom: '1px solid rgba(255,255,255,0.08)'
        });
    }
});
navLinks.forEach(l => l.addEventListener('click', () => {
    if (window.innerWidth < 769) navLinksContainer.removeAttribute('style');
}));

const bot = document.getElementById('companion-bot');
const heroSection = document.getElementById('hero');

const pupilL = document.querySelector('.pupil-l');
const pupilR = document.querySelector('.pupil-r');

document.addEventListener('mousemove', (e) => {
    if (!bot || !pupilL || !pupilR) return;
    if (bot.classList.contains('state-coding') || bot.classList.contains('state-ai') || bot.classList.contains('state-hardware') || bot.classList.contains('state-contact') || bot.classList.contains('state-reading')) return;

    const botRect = bot.getBoundingClientRect();
    const botCenterX = botRect.left + (botRect.width * 0.5);
    const botCenterY = botRect.top + (botRect.height * 0.5); 

    const dx = e.clientX - botCenterX;
    const dy = e.clientY - botCenterY;
    const angle = Math.atan2(dy, dx);
    
    const maxShift = 4; 
    const shiftX = Math.cos(angle) * maxShift;
    const shiftY = Math.sin(angle) * maxShift;

    pupilL.style.transform = `translate(${shiftX}px, ${shiftY}px)`;
    pupilR.style.transform = `translate(${shiftX}px, ${shiftY}px)`;
});

function updateBotScroll() {
    if (!bot || window.innerWidth <= 768) {
        if (bot) {
            bot.style.width = '120px';
            bot.style.height = '120px';
            bot.style.top = 'auto';
            bot.style.bottom = '20px';
            bot.style.right = '20px';
        }
        return;
    }

    const heroTop = (window.innerHeight / 2) - 150;
    const heroRight = window.innerWidth * 0.08;
    const heroSize = 300;

    const cornerTop = window.innerHeight - 120 - 30;
    const cornerRight = 30;
    const cornerSize = 120;

    const startScroll = heroTop;
    const scrollDistance = 400;
    const endScroll = startScroll + scrollDistance;

    const scrollY = window.scrollY;

    if (scrollY <= startScroll) {
        bot.style.width = `${heroSize}px`;
        bot.style.height = `${heroSize}px`;
        bot.style.top = `${heroTop}px`;
        bot.style.right = `${heroRight}px`;
    } else if (scrollY >= endScroll) {
        bot.style.width = `${cornerSize}px`;
        bot.style.height = `${cornerSize}px`;
        bot.style.top = `${cornerTop}px`;
        bot.style.right = `${cornerRight}px`;
    } else {
        const progress = (scrollY - startScroll) / scrollDistance;
        const ease = progress * (2 - progress);

        const currentSize = heroSize - ((heroSize - cornerSize) * ease);
        const currentTop = heroTop + ((cornerTop - heroTop) * ease);
        const currentRight = heroRight - ((heroRight - cornerRight) * ease);

        bot.style.width = `${currentSize}px`;
        bot.style.height = `${currentSize}px`;
        bot.style.top = `${currentTop}px`;
        bot.style.right = `${currentRight}px`;
    }
}
window.addEventListener('scroll', updateBotScroll, { passive: true });
window.addEventListener('resize', updateBotScroll);
updateBotScroll();

const allStates = [
    'state-hello',
    'state-music',
    'state-ai',
    'state-coding',
    'state-linkedin',
    'state-github',
    'state-email',
    'state-hardware',
    'state-reading'
];

const reactionEls = document.querySelectorAll('[data-bot-state]');

reactionEls.forEach(el => {
    el.addEventListener('mouseenter', (e) => {
        e.stopPropagation();
        const key = el.getAttribute('data-bot-state');
        
        allStates.forEach(s => bot.classList.remove(s));
        if (key && allStates.includes(`state-${key}`)) {
            bot.classList.add(`state-${key}`);
        }
        
        if (key !== 'hello' && key !== 'music') {
            pupilL.style.transform = 'translate(0px, 0px)';
            pupilR.style.transform = 'translate(0px, 0px)';
        }
    });

    el.addEventListener('mouseleave', (e) => {
        e.stopPropagation();
        allStates.forEach(s => bot.classList.remove(s));
        bot.classList.add('state-hello');
    });
});

// --- Hero Code Typing Effect ---
const typingCursor = document.getElementById('typing-cursor');
const heroCta = document.getElementById('hero-cta');

const typeSteps = [
    { targetId: 'type-greeting', text: 'printf("Hello World");' },
    { targetId: 'type-name', text: 'Sahindeep Singh' },
    { targetId: 'type-roles', text: null, badges: ['Mechatronics Engineer', 'Web Developer', 'Sound Engineer'] },
    { targetId: 'type-desc', text: 'Bridging the gap between code and hardware. Building interactive web applications and immersive audio experiences.' }
];

let stepIndex = 0;
let charIndex = 0;
let badgeIndex = 0;
let isTyping = true;
let typeTimeout = null;
let currentTarget = null;
let currentBadge = null;

function moveCursorTo(el) {
    if (typingCursor && el) {
        el.appendChild(typingCursor);
    }
}

function typeNextChar() {
    if (!isTyping) return;

    if (stepIndex >= typeSteps.length) {
        finishTyping();
        return;
    }

    const step = typeSteps[stepIndex];

    if (charIndex === 0 && badgeIndex === 0) {
        currentTarget = document.getElementById(step.targetId);
        moveCursorTo(currentTarget);
    }

    if (step.badges) {
        if (badgeIndex < step.badges.length) {
            if (charIndex === 0) {
                currentBadge = document.createElement('span');
                currentBadge.className = 'role-badge';
                currentTarget.insertBefore(currentBadge, typingCursor);
            }

            const badgeText = step.badges[badgeIndex];
            if (charIndex < badgeText.length) {
                currentBadge.textContent += badgeText.charAt(charIndex);
                charIndex++;
                typeTimeout = setTimeout(typeNextChar, 18);
            } else {
                charIndex = 0;
                badgeIndex++;
                typeTimeout = setTimeout(typeNextChar, 120);
            }
        } else {
            charIndex = 0;
            badgeIndex = 0;
            stepIndex++;
            typeTimeout = setTimeout(typeNextChar, 200);
        }
    } else {
        if (charIndex < step.text.length) {
            const textNode = typingCursor.previousSibling;
            if (textNode && textNode.nodeType === 3) {
                textNode.textContent += step.text.charAt(charIndex);
            } else {
                const newText = document.createTextNode(step.text.charAt(charIndex));
                currentTarget.insertBefore(newText, typingCursor);
            }
            charIndex++;
            typeTimeout = setTimeout(typeNextChar, 18);
        } else {
            charIndex = 0;
            stepIndex++;
            typeTimeout = setTimeout(typeNextChar, 200);
        }
    }
}

function finishTyping() {
    isTyping = false;
    if (heroCta) heroCta.style.opacity = '1';
    window.removeEventListener('scroll', completeAllTyping);
}

function completeAllTyping() {
    if (!isTyping || window.scrollY <= 10) return;
    isTyping = false;
    if (typeTimeout) clearTimeout(typeTimeout);

    for (let i = stepIndex; i < typeSteps.length; i++) {
        const step = typeSteps[i];
        const el = document.getElementById(step.targetId);

        if (step.badges) {
            let startBadge = (i === stepIndex) ? badgeIndex : 0;
            for (let b = startBadge; b < step.badges.length; b++) {
                if (i === stepIndex && b === badgeIndex && currentBadge) {
                    currentBadge.textContent = step.badges[b];
                } else {
                    const badge = document.createElement('span');
                    badge.className = 'role-badge';
                    badge.textContent = step.badges[b];
                    el.insertBefore(badge, typingCursor.parentNode === el ? typingCursor : null);
                }
            }
        } else {
            const existingText = el.textContent.replace('_', '');
            const textNode = document.createTextNode(i === stepIndex ? step.text : step.text);
            if (i === stepIndex && el.firstChild && el.firstChild.nodeType === 3) {
                el.firstChild.textContent = step.text;
            } else {
                el.textContent = '';
                el.appendChild(document.createTextNode(step.text));
            }
        }
    }

    const descEl = document.getElementById('type-desc');
    descEl.textContent = '';
    descEl.appendChild(document.createTextNode(typeSteps[3].text));
    descEl.appendChild(typingCursor);
    finishTyping();
}

window.addEventListener('scroll', completeAllTyping, { passive: true });
setTimeout(typeNextChar, 400);
