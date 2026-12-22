// Pick a phase and the trail heats up to it.
// The page is complete without this file; it opens on the second phase.
const way = document.querySelector('.stage .way');
if (way) {
	const stops = [...way.querySelectorAll('button')];
	const panels = [...document.querySelectorAll('.stage .phase > div')];
	stops.forEach((stop, picked) => {
		stop.addEventListener('click', () => {
			way.style.setProperty('--heat', stop.dataset.heat);
			stops.forEach((other, i) => {
				other.setAttribute('aria-pressed', String(i === picked));
				other.classList.toggle('done', i <= picked);
			});
			panels.forEach((panel, i) => { panel.hidden = i !== picked; });
		});
	});
}
