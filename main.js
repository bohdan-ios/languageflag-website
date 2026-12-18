const themeButton = document.querySelector('#theme');
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
let savedTheme;
try { savedTheme = localStorage.getItem('theme'); } catch { /* Storage can be disabled. */ }

function applyTheme() {
    const dark = savedTheme ? savedTheme === 'dark' : systemTheme.matches;
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    themeButton.querySelector('use').setAttribute('href', dark ? '#sun' : '#moon');
    themeButton.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
}

themeButton.addEventListener('click', () => {
    savedTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    try { localStorage.setItem('theme', savedTheme); } catch { /* Keep the in-page setting. */ }
});
systemTheme.addEventListener('change', applyTheme);
applyTheme();
themeButton.hidden = false;

// This preview uses only its own controls. It never reads the visitor's keyboard.
const demo = document.querySelector('#demo');
const indicator = demo.querySelector('.indicator');
const layouts = [...demo.querySelectorAll('.layouts button')];
const playback = document.querySelector('#playback');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let index = 0;
let playing = !reducedMotion.matches;
let onScreen = false;
let changeTimer;
let hideTimer;

function updateLayout(next) {
    index = next;
    const button = layouts[index];
    layouts.forEach(layout => layout.setAttribute('aria-pressed', String(layout === button)));
    for (const element of demo.querySelectorAll('.indicator, .current')) {
        element.querySelector('img').src = button.querySelector('img').src;
        element.querySelector('span').textContent = button.dataset.name;
    }
    indicator.classList.remove('hiding', 'switch');
    // Restart the preview even when the same language is selected twice.
    void indicator.offsetWidth;
    indicator.classList.add('switch');
}

indicator.addEventListener('animationend', () => indicator.classList.remove('switch'));

function schedule(manualPreview = false) {
    clearTimeout(changeTimer);
    clearTimeout(hideTimer);
    indicator.classList.remove('hiding');
    playback.querySelector('use').setAttribute('href', playing ? '#pause' : '#play');
    playback.title = playing ? 'Pause demo' : 'Play demo';
    playback.setAttribute('aria-label', playback.title);

    if (!onScreen || document.hidden) return;
    if (!playing) {
        // Manual switches show one complete cycle. Pause holds the current frame.
        if (manualPreview && !reducedMotion.matches) {
            hideTimer = setTimeout(() => indicator.classList.add('hiding'), 2200);
        }
        return;
    }
    // Leave a brief gap between switches. The menu bar flag stays in place.
    hideTimer = setTimeout(() => indicator.classList.add('hiding'), 2620);
    changeTimer = setTimeout(() => {
        updateLayout((index + 1) % layouts.length);
        schedule();
    }, 3100);
}

layouts.forEach((button, i) => {
    button.addEventListener('click', () => {
        playing = false;
        updateLayout(i);
        schedule(true);
    });
});

playback.addEventListener('click', () => {
    playing = !playing;
    if (playing) updateLayout((index + 1) % layouts.length);
    schedule();
});

reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
        playing = false;
        schedule();
    }
});
document.addEventListener('visibilitychange', () => schedule());
new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    schedule();
}).observe(demo);

demo.querySelector('.controls').hidden = false;
schedule();

const homebrew = document.querySelector('#homebrew');
function expandHomebrew() {
    if (location.hash === '#homebrew') homebrew.open = true;
}
document.querySelector('#brew').addEventListener('click', () => { homebrew.open = true; });
window.addEventListener('hashchange', expandHomebrew);
expandHomebrew();

const copy = document.querySelector('#copy');
const feedback = homebrew.querySelector('.copy-status');
if (navigator.clipboard?.writeText) {
    copy.hidden = false;
    copy.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(homebrew.querySelector('code').textContent);
            feedback.textContent = 'Command copied.';
        } catch {
            feedback.textContent = 'Select the command and press ⌘C to copy it.';
        }
    });
}
