// inline icons, so nothing is loaded from the internet
const Icon = (props) => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
		stroke-linejoin="round"
		className={props.className ?? "h-5 w-5"}
	>
		<path d={props.d} />
	</svg>
);

export const SpinnerIcon = () => <Icon className="h-6 w-6 animate-spin" d="M12 3a9 9 0 1 1-9 9" />;
export const BanIcon = () => <Icon className="h-6 w-6" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M5.6 5.6l12.8 12.8" />;
export const TrashIcon = () => <Icon d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />;
export const LeftIcon = () => <Icon d="M19 12H5M11 6l-6 6 6 6" />;
export const RightIcon = () => <Icon d="M5 12h14M13 6l6 6-6 6" />;
