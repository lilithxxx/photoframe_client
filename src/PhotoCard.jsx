import { useEffect, useState } from "preact/hooks";
import apiFetch from "./apiFetch";
import Loading from "./Loading";
import { BanIcon, TrashIcon, LeftIcon, RightIcon } from "./Icons";

// thumbnails load one at a time, because the frame's server only takes a few connections
let queue = Promise.resolve();

const PhotoCard = (props) => {
	const { id, selected, busy, isFirst, isLast, onSelect, onMove, onDelete } = props;
	const [src, setSrc] = useState(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		queue = queue.then(async () => {
			try {
				// give up after 5s so one stuck request cannot hold up the rest
				const resp = await apiFetch("GET", "/thumb/" + id, null, AbortSignal.timeout(5000));
				if (resp.status === 200) {
					const blob = await resp.blob();
					setSrc(URL.createObjectURL(blob));
				}
			} catch (err) {
				console.log(err);
			} finally {
				setLoading(false);
			}
		});
	}, [id]);

	// run a button's action without also toggling the card's selection
	const act = (action) => (e) => {
		e.stopPropagation();
		action();
	};

	const button = "absolute flex h-9 w-9 items-center justify-center rounded-full bg-pink-50 text-pink-700 shadow disabled:opacity-40";

	return (
		<div
			onClick={onSelect}
			className="relative flex h-36 w-60 items-center justify-center rounded-lg bg-pink-50"
		>
			{loading ? (
				<Loading />
			) : src ? (
				<img src={src} onError={() => setSrc(null)} className="h-full w-full rounded-lg object-cover" />
			) : (
				<span className="text-pink-300">
					<BanIcon />
				</span>
			)}
			{selected && (
				<>
					<button className={`${button} top-2 right-2`} disabled={busy} onClick={act(onDelete)}>
						<TrashIcon />
					</button>
					<button
						className={`${button} bottom-2 left-2`}
						disabled={busy || isFirst}
						onClick={act(() => onMove(-1))}
					>
						<LeftIcon />
					</button>
					<button
						className={`${button} right-2 bottom-2`}
						disabled={busy || isLast}
						onClick={act(() => onMove(1))}
					>
						<RightIcon />
					</button>
				</>
			)}
		</div>
	);
};

export default PhotoCard;
