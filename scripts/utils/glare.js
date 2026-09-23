export function glowEffect() {
    const liquidNav = document.getElementById('liquidNav');
    const glare = document.getElementById('glare');
    liquidNav.addEventListener('mousemove', e => {
        const r = liquidNav.getBoundingClientRect();
        glare.style.setProperty('--gx', (e.clientX - r.left) + 'px');
        glare.style.setProperty('--gy', (e.clientY - r.top) + 'px');
    });
}