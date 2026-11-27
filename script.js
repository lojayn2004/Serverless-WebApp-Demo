const form = document.querySelector('form');
const greeting = document.querySelector('#greeting');
const nameInput = document.querySelector('#name');

form.addEventListener('submit', (event) => {
	event.preventDefault();
	const name = nameInput.value.trim();

	if (!name) {
		greeting.textContent = '';
		nameInput.focus();
		return;
	}

	greeting.textContent = `Hello, ${name}!`;
});

const counter = document.querySelector('.counter-number');

async function updateCounter() {
	try {
		const response = await fetch(
			'https://quvky3bzgiuiac7jbfta7xeeii0mjqit.lambda-url.eu-north-1.on.aws/'
		);

		if (!response.ok) {
			throw new Error(`Counter request failed: ${response.status}`);
		}

		const data = await response.json();
		const body = data.body ? JSON.parse(data.body) : data;
		const views = body.count ?? body;

		counter.textContent = `Views: ${views}`;
	} catch (error) {
		console.error(error);
		counter.textContent = 'Views: unavailable';
	}
}

updateCounter();
