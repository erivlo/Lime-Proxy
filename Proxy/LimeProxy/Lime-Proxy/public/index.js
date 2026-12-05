"use strict";

const form = document.getElementById("sj-form");
const address = document.getElementById("sj-address");
const searchEngine = document.getElementById("sj-search-engine");
const error = document.getElementById("sj-error");
const errorCode = document.getElementById("sj-error-code");

const { ScramjetController } = $scramjetLoadController();

const scramjet = new ScramjetController({
	files: {
		wasm: "/scram/scramjet.wasm.wasm",
		all: "/scram/scramjet.all.js",
		sync: "/scram/scramjet.sync.js",
	},
});

scramjet.init();

const connection = new BareMux.BareMuxConnection("/baremux/worker.js");

let frame = null;

async function navigate(input) {
	await registerSW();

	const url = search(input, searchEngine.value);

	const wispUrl =
	(location.protocol === "https:" ? "wss" : "ws") +
	"://" +
	location.host +
	"/wisp/";

	if ((await connection.getTransport()) !== "/libcurl/index.mjs") {
		await connection.setTransport("/libcurl/index.mjs", [
			{ websocket: wispUrl },
		]);
	}

	if (!frame) {
		frame = scramjet.createFrame();
		frame.frame.id = "sj-frame";
		document.body.appendChild(frame.frame);
	}

	frame.go(url);
}

/* Main search box */
form.addEventListener("submit", async (event) => {
	event.preventDefault();

	try {
		await navigate(address.value);
	} catch (err) {
		error.textContent = "Failed to load page.";
		errorCode.textContent = err.toString();
		console.error(err);
	}
});

/* Top browser URL bar */
const urlForm = document.getElementById("url-form");
const urlBar = document.getElementById("url-bar");

urlForm.addEventListener("submit", async (event) => {
	event.preventDefault();

	try {
		await navigate(urlBar.value);
	} catch (err) {
		error.textContent = "Failed to load page.";
		errorCode.textContent = err.toString();
		console.error(err);
	}
});
document.getElementById("back-btn").addEventListener("click", () => {
	if (frame) frame.back();
});

document.getElementById("forward-btn").addEventListener("click", () => {
	if (frame) frame.forward();
});

document.getElementById("reload-btn").addEventListener("click", () => {
	if (frame) frame.reload();
});
