const apiFetch = (method, path, body = null, signal) => {
	const options = {
		method,
		signal,
		credentials: "include",
		headers: {
			"Content-Type": "application/json",
		},
	}

	if (body) {
		options.body = body instanceof Blob ? body : JSON.stringify(body);
	}

	return fetch(path, options);
};

export default apiFetch;
