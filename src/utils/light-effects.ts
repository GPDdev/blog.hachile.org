// Swup 保留导航栏与壁纸。动效层不接收事件，原生指针、链接和选字保持不变。
export function initLightEffects(controls: HTMLFieldSetElement): void {
	const sky = document.getElementById("firefly-sky");
	const layer = document.createElement("div");
	layer.id = "pointer-lights";
	layer.setAttribute("aria-hidden", "true");
	document.body.append(layer);
	const reduced = matchMedia("(prefers-reduced-motion: reduce)");
	const toggles = controls.querySelectorAll("input");
	const preferences = new Map<string, boolean>();
	const key = (name: string) => `blog-effect-${name}`;

	function sync() {
		controls.disabled = reduced.matches;
		for (const input of toggles) {
			input.checked = !reduced.matches && preferences.get(input.name) !== false;
		}
		sky?.toggleAttribute("hidden", !enabled("sky"));
		layer.replaceChildren();
	}
	function enabled(name: string) {
		return !reduced.matches && preferences.get(name) !== false;
	}
	for (const input of toggles) {
		const name = input.name;
		try {
			preferences.set(name, localStorage.getItem(key(name)) !== "false");
		} catch {
			/* 仍可在本次访问中更改 */
		}
		input.addEventListener("change", () => {
			preferences.set(name, input.checked);
			try {
				localStorage.setItem(key(name), String(input.checked));
			} catch {
				/* 仅保留在当前页面 */
			}
			sync();
		});
	}
	reduced.addEventListener("change", sync);
	sync();
	if (sky && "IntersectionObserver" in window) {
		new IntersectionObserver(([entry]) => {
			sky.classList.toggle("offscreen", !entry.isIntersecting);
		}).observe(sky);
	}

	function ignore(event: MouseEvent) {
		return (
			document.hidden ||
			document.body.classList.contains("immersive-reading") ||
			(event.target instanceof Element &&
				event.target.closest(
					"input, textarea, select, [contenteditable], #music-nav-panel",
				))
		);
	}

	// 只在鼠标移动或点击时短暂生成粒子。快速连续点击时优先移除最早的一组。
	function point(x: number, y: number, kind: string, duration: number) {
		if (layer.childElementCount >= 22) layer.firstElementChild?.remove();
		const item = document.createElement("span");
		item.className = kind;
		item.style.left = `${x}px`;
		item.style.top = `${y}px`;
		layer.append(item);
		window.setTimeout(() => item.remove(), duration);
		return item;
	}

	let lastX = 0;
	let lastY = 0;
	let lastTime = 0;
	document.addEventListener(
		"pointermove",
		(event) => {
			if (
				event.pointerType !== "mouse" ||
				event.buttons ||
				!enabled("trail") ||
				event.timeStamp - lastTime < 32 ||
				Math.hypot(event.clientX - lastX, event.clientY - lastY) < 10 ||
				ignore(event)
			)
				return;
			lastX = event.clientX;
			lastY = event.clientY;
			lastTime = event.timeStamp;
			const star = point(lastX, lastY, "trail", 480);
			star.style.setProperty("--drift", `${Math.random() * 16 - 8}px`);
		},
		{ passive: true },
	);

	document.addEventListener(
		"click",
		(event) => {
			if (
				!enabled("burst") ||
				event.button !== 0 ||
				event.detail === 0 ||
				ignore(event) ||
				window.getSelection()?.isCollapsed === false
			)
				return;
			const burst = point(event.clientX, event.clientY, "burst", 760);
			const angle = Math.random() * Math.PI;
			for (let i = 0; i < 10; i++) {
				const spark = document.createElement("i");
				const direction = angle + (i * Math.PI) / 5;
				const distance = 35 + Math.random() * 28;
				spark.style.setProperty("--dx", `${Math.cos(direction) * distance}px`);
				spark.style.setProperty("--dy", `${Math.sin(direction) * distance}px`);
				burst.append(spark);
			}
		},
		{ capture: true, passive: true },
	);
}
