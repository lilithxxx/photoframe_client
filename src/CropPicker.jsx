import { useEffect, useMemo, useState } from "preact/hooks";

// slide to choose which 5:3 part of the photo to keep, or fit the whole photo
const CropPicker = (props) => {
	const { file, action, onConfirm, onCancel } = props;
	const [position, setPosition] = useState(50);
	const [fit, setFit] = useState(false);
	const url = useMemo(() => URL.createObjectURL(file), [file]);

	useEffect(() => () => URL.revokeObjectURL(url), [url]);

	return (
		<div className="fixed inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-pink-100 p-4">
			<img
				src={url}
				className={`aspect-[5/3] w-full max-w-xl rounded-lg ${fit ? "bg-white object-contain" : "object-cover"}`}
				style={{ objectPosition: fit ? "center" : `${position}% ${position}%` }}
			/>
			{!fit && (
				<input
					type="range"
					min="0"
					max="100"
					value={position}
					onInput={(e) => setPosition(Number(e.currentTarget.value))}
					className="w-full max-w-xl accent-pink-700"
				/>
			)}
			<label className="flex items-center gap-2 text-pink-700">
				<input
					type="checkbox"
					checked={fit}
					onChange={(e) => setFit(e.currentTarget.checked)}
					className="accent-pink-700"
				/>
				Fit to screen
			</label>
			<div className="flex gap-4">
				<button onClick={onCancel} className="rounded-full border border-pink-700 px-6 py-2 text-pink-700">
					Cancel
				</button>
				<button onClick={() => onConfirm(position / 100, fit)} className="rounded-full bg-pink-200 px-6 py-2 text-pink-700">
					{action}
				</button>
			</div>
		</div>
	);
};

export default CropPicker;
