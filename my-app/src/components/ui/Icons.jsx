// A few simple line icons. Usage: <Icon name="cart" className="h-5 w-5" />

const PATHS = {
  cart: "M6 6h15l-1.5 9h-12z M6 6L5 3H2 M9 20a1 1 0 100-2 1 1 0 000 2z M18 20a1 1 0 100-2 1 1 0 000 2z",
  menu: "M4 7h16M4 12h16M4 17h16",
  close: "M6 6l12 12M18 6L6 18",
  search: "M11 18a7 7 0 100-14 7 7 0 000 14z M21 21l-4.3-4.3",
  trash: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  check: "M5 13l4 4L19 7",
  back: "M15 5l-7 7 7 7",
  user: "M12 12a4 4 0 100-8 4 4 0 000 8z M4 21a8 8 0 0116 0",
  box: "M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 4 9-4 M12 11v10",
  grid: "M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z",
  users: "M9 11a4 4 0 100-8 4 4 0 000 8z M2 21a7 7 0 0114 0 M17 4a4 4 0 010 7 M22 21a7 7 0 00-4-6",
  home: "M3 11l9-8 9 8M5 10v10h14V10",
  chevron: "M6 9l6 6 6-6",
  alert: "M12 9v4M12 17h.01M10.3 3.9L2 18a2 2 0 001.7 3h16.6A2 2 0 0022 18L13.7 3.9a2 2 0 00-3.4 0z",
  logout: "M9 21H5V3h4 M16 17l5-5-5-5 M21 12H9",
  edit: "M4 20h4L19 9l-4-4L4 16z",
  bag: "M5 8h14l-1 12H6z M9 8V6a3 3 0 016 0v2",
};

export default function Icon({ name, className = "h-5 w-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
