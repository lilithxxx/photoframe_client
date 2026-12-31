import { useCallback, useEffect, useState } from "preact/hooks";
import apiFetch from "./apiFetch";
import PhotoCard from "./PhotoCard";
import Loading from "./Loading";
import { convertPhoto } from "./convertPhoto";
import CropPicker from "./CropPicker";

const App = () => {
	const [photos, setPhotos] = useState([]);
	const [error, setError] = useState("");
	const [uploading, setUploading] = useState(false);
	const [pending, setPending] = useState(null);

	const [selected, setSelected] = useState(null);
	const [busy, setBusy] = useState(false);
	const [submitted, setSubmitted] = useState(false);
	const full = photos.length >= 30;

	const fetchPhotos = useCallback(async () => {
		try {
			const resp = await apiFetch("GET", "/photos");
			if (resp.status === 200) {
				setPhotos(await resp.json());
			} else {
				setError("Could not load photos");
			}
		} catch (err) {
			console.log(err);
			setError("Could not load photos");
		}
	}, []);

	const pickPhoto = (e) => {
		setPending(e.currentTarget.files[0] ?? null);
		e.currentTarget.value = "";
	};

	const addPhoto = async (position, fit) => {
		const file = pending;
		setPending(null);
		setUploading(true);
		setError("");
		try {
			const resp = await apiFetch("POST", "/photos", await convertPhoto(file, position, fit));
			if (resp.ok) {
				await fetchPhotos();
			} else {
				setError("Could not add photo");
			}
		} catch (err) {
			console.log(err);
			setError("Could not add photo");
		} finally {
			setUploading(false);
		}
	};

	// send a change, then reload so the screen matches the server
	const change = async (method, path, body, message) => {
		setBusy(true);
		setError("");
		try {
			const resp = await apiFetch(method, path, body);
			if (!resp.ok) setError(message);
			await fetchPhotos();
		} catch (err) {
			console.log(err);
			setError(message);
		} finally {
			setBusy(false);
		}
	};

	const movePhoto = (index, step) => {
		const order = [...photos];
		[order[index], order[index + step]] = [order[index + step], order[index]];
		change("PUT", "/order", order, "Could not reorder");
	};

	const deletePhoto = (id) => {
		if (!confirm("Delete this photo?")) return;
		change("DELETE", "/photos/" + id, null, "Could not delete photo");
	};

	const submit = async () => {
		setError("");
		try {
			const resp = await apiFetch("POST", "/submit");
			if (resp.ok) {
				setSubmitted(true);
			} else {
				setError("Could not submit");
			}
		} catch (err) {
			console.log(err);
			setError("Could not submit");
		}
	};

	const photoItems = photos.map((id, index) => (
		<PhotoCard
			key={id}
			id={id}
			selected={id === selected}
			busy={busy}
			isFirst={index === 0}
			isLast={index === photos.length - 1}
			onSelect={() => setSelected(id === selected ? null : id)}
			onMove={(step) => movePhoto(index, step)}
			onDelete={() => deletePhoto(id)}
		/>
	));

	useEffect(() => {
		fetchPhotos();
	}, [fetchPhotos]);

	if (submitted) {
		return (
			<div className="flex min-h-screen items-center justify-center bg-pink-100 p-4 text-center font-serif text-pink-700">
				Done! The frame's Wi-Fi is turning off.
				<br />
				You can close this tab now.
			</div>
		);
	}

	return (
		<div className="flex min-h-screen flex-col bg-pink-100 p-4 font-serif">
			<h1 className="my-6 text-center text-3xl text-pink-700">Photoframe</h1>
			<div className="flex flex-wrap justify-center gap-4">{photoItems}</div>
			<div className="mt-auto flex flex-col items-center gap-2 pt-6">
				{pending && (
					<CropPicker file={pending} action="Upload" onConfirm={addPhoto} onCancel={() => setPending(null)} />
				)}
				{error && <p className="text-pink-700">{error}</p>}
				<div className="flex gap-4">
					<label className="flex cursor-pointer items-center gap-2 rounded-full bg-pink-200 px-6 py-2 text-pink-700">
						{uploading ? <Loading /> : full ? "Frame full (30)" : "Add Photo"}
						<input
							type="file"
							accept="image/*"
							className="hidden"
							disabled={uploading || full}
							onChange={pickPhoto}
						/>
					</label>
					<button
						onClick={submit}
						disabled={uploading || busy}
						className="rounded-full border border-pink-700 px-6 py-2 text-pink-700 disabled:opacity-40"
					>
						Submit
					</button>
				</div>
			</div>
		</div>
	);
};

export default App;
