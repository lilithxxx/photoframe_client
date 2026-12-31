import { processImage, SPECTRA6 } from "@aitjcize/epaper-image-convert";

/* Why even dither?
The frame is made with pixels and one pixel must be made of one of the 6 color codes the frame supports. Without dithering, every pixel decides alone which of the 6 it wants.
With dithering, each pixel makes up for the mistakes of the ones before it.

Take a flat grey patch, with 0 = black, 100 = white, and every pixel wanting 40.

Without dithering: 40 is closer to black, so every pixel turns black.

■ ■ ■ ■ ■        average 0 (wanted 40)

With dithering: the leftover is passed to the next pixel.

┌───────┬──────────────────┬─────────────┬────────────────────┐
│ Pixel │ Wants + leftover │    Gets     │ Leftover passed on │
├───────┼──────────────────┼─────────────┼────────────────────┤
│ 1     │ 40               │ black (0)   │ +40                │
├───────┼──────────────────┼─────────────┼────────────────────┤
│ 2     │ 40 + 40 = 80     │ white (100) │ −20                │
├───────┼──────────────────┼─────────────┼────────────────────┤
│ 3     │ 40 − 20 = 20     │ black (0)   │ +20                │
├───────┼──────────────────┼─────────────┼────────────────────┤
│ 4     │ 40 + 20 = 60     │ white (100) │ −40                │
├───────┼──────────────────┼─────────────┼────────────────────┤
│ 5     │ 40 − 40 = 0      │ black (0)   │ 0                  │
└───────┴──────────────────┴─────────────┴────────────────────┘

■ □ ■ □ ■        average 40 (wanted 40)

Every pixel is still pure black or white, but from a distance our eye blends them into the grey we wanted. Colours work the same way, just with 6 choices.

*/

// ink name -> colour code on the panel
const CODES = { black: 0, white: 1, yellow: 2, red: 3, blue: 5, green: 6 };

// pure colour that processImage outputs, e.g. "255,0,0" -> 3 (red)
const CODE_BY_RGB = Object.fromEntries(
	Object.entries(CODES).map(([name, code]) => {
		const { r, g, b } = SPECTRA6.theoretical[name];
		return [`${r},${g},${b}`, code];
	}),
);

// image -> raw panel bytes, two pixels per byte, left pixel in the high half
const toInkBytes = (image, width, height, scaleMode) => {
	const { canvas } = processImage(image, { displayWidth: width, displayHeight: height, scaleMode });
	const { data } = canvas.getContext("2d").getImageData(0, 0, width, height);
	const codeAt = (i) => CODE_BY_RGB[`${data[i * 4]},${data[i * 4 + 1]},${data[i * 4 + 2]}`];

	const bytes = new Uint8Array((width * height) / 2);
	for (let i = 0; i < bytes.length; i++) {
		bytes[i] = (codeAt(i * 2) << 4) | codeAt(i * 2 + 1);
	}
	return bytes;
};

// image -> 100x60 JPEG, zero padded to exactly 3,000 bytes (only the app shows it)
const toThumbBytes = async (image) => {
	const canvas = document.createElement("canvas");
	canvas.width = 100;
	canvas.height = 60;

	const ctx = canvas.getContext("2d");
	ctx.imageSmoothingQuality = "high";

	// whole image, centred on white (a 5:3 image fills it completely)
	ctx.fillStyle = "white";
	ctx.fillRect(0, 0, 100, 60);
	const scale = Math.min(100 / image.width, 60 / image.height);
	const width = Math.round(image.width * scale);
	const height = Math.round(image.height * scale);
	ctx.drawImage(image, (100 - width) / 2, (60 - height) / 2, width, height);

	// lower the quality until it fits
	let jpeg;
	for (let quality = 0.9; quality > 0; quality -= 0.1) {
		jpeg = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
		if (jpeg.size <= 3000) break;
	}

	return new Blob([jpeg, new Uint8Array(3000 - jpeg.size)]);
};

// decode with <img>, the same way CropPicker shows the photo
const loadImage = async (file) => {
	const image = new Image();
	image.src = URL.createObjectURL(file);
	await image.decode();
	URL.revokeObjectURL(image.src);
	return image;
};

// photo file -> its 5:3 part; position 0..1 slides along whichever side overflows
export const cropToFrame = async (file, position) => {
	const image = await loadImage(file);
	const { naturalWidth, naturalHeight } = image;
	const width = Math.round(Math.min(naturalWidth, (naturalHeight * 5) / 3));
	const height = Math.round((width * 3) / 5);
	const x = (naturalWidth - width) * position;
	const y = (naturalHeight - height) * position;

	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	canvas.getContext("2d").drawImage(image, x, y, width, height, 0, 0, width, height);
	return canvas;
};

// photo file -> 3,000 byte thumbnail followed by 192,000 byte photo
// fit keeps the whole photo with white bars; position is then unused
export const convertPhoto = async (file, position, fit) => {
	const image = fit ? await loadImage(file) : await cropToFrame(file, position);
	return new Blob([await toThumbBytes(image), toInkBytes(image, 800, 480, fit ? "fit" : "cover")]);
};
